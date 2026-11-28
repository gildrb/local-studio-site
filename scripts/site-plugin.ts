import type { IncomingMessage, ServerResponse } from "node:http";
import { type Connect, type Plugin } from "vite";
import { handleApi, isApiPath } from "../worker/api.ts";
import { headersFile, redirectsFile } from "./cloudflare-config.ts";
import {
	agentDocument,
	agentDocuments,
	HOMEPAGE_LINK_HEADER,
	markdownTokenCount,
	wantsMarkdown,
} from "../src/agent/documents.ts";
import { notFoundHtml, notFoundMarkdown } from "../src/agent/pages.ts";
import { isRoutePath, markdownPages, normalizePath, redirectFor } from "../src/domain/route.ts";

/** Bridges a Connect request to the Worker's Fetch API handlers. */
async function serveApi(pathname: string, request: IncomingMessage, response: ServerResponse) {
	request.setEncoding("utf8");
	let source = "";
	for await (const chunk of request) {
		const value: unknown = chunk;
		if (typeof value !== "string") throw new TypeError("Expected a UTF-8 request body chunk.");
		source += value;
		if (Buffer.byteLength(source) > 1_048_576) {
			response.statusCode = 413;
			response.end("Request body too large");
			return;
		}
	}
	const headers = new Headers();
	for (const [name, value] of Object.entries(request.headers)) {
		if (typeof value === "string") headers.set(name, value);
	}
	const method = request.method ?? "GET";
	const apiResponse = await handleApi(
		new Request(new URL(pathname, "http://localstudio.invalid"), {
			method,
			headers,
			body: method === "GET" || method === "HEAD" ? null : source,
		}),
		pathname,
	);
	response.statusCode = apiResponse.status;
	apiResponse.headers.forEach((value, name) => response.setHeader(name, value));
	response.end(await apiResponse.text());
}

function siteMiddleware(development: boolean): Connect.NextHandleFunction {
	return (request, response, next) => {
		try {
			const url = new URL(request.url ?? "/", "http://localstudio.invalid");
			const pathname = normalizePath(url.pathname);
			const redirect = redirectFor(pathname);
			if (redirect !== null) {
				response.statusCode = 308;
				response.setHeader("Location", redirect);
				response.end();
				return;
			}

			if (isApiPath(pathname)) {
				serveApi(pathname, request, response).catch(next);
				return;
			}

			const markdown = wantsMarkdown(request.headers.accept ?? "");
			const documentPath = markdown ? (markdownPages().get(pathname) ?? pathname) : pathname;
			const document = agentDocument(documentPath);
			if (document !== null) {
				response.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
				response.setHeader("Content-Type", document.contentType);
				response.setHeader("Vary", "Accept");
				response.setHeader("Content-Signal", "search=yes, ai-input=yes, ai-train=yes");
				if (document.contentType.includes("text/markdown")) {
					response.setHeader("x-markdown-tokens", markdownTokenCount(document.body));
				}
				if (pathname === "/" || documentPath === "/index.md") {
					response.setHeader("Link", HOMEPAGE_LINK_HEADER);
				}
				response.end(request.method === "HEAD" ? undefined : document.body);
				return;
			}
			if (markdown) {
				response.statusCode = 404;
				response.setHeader("Content-Type", "text/markdown; charset=utf-8");
				response.end(request.method === "HEAD" ? undefined : notFoundMarkdown);
				return;
			}

			if (isRoutePath(pathname)) {
				response.setHeader("Vary", "Accept");
				response.setHeader("Content-Signal", "search=yes, ai-input=yes, ai-train=yes");
				if (pathname === "/") response.setHeader("Link", HOMEPAGE_LINK_HEADER);
				if (development) response.setHeader("Cache-Control", "no-store");
				// HtmlServerVite's own middleware renders route paths; keep assets and HMR in Vite's stack.
			}
			next();
		} catch (error) {
			next(error);
		}
	};
}

const notFoundMiddleware: Connect.NextHandleFunction = (request, response, next) => {
	// Vite's index HTML transform runs after configureServer's post hooks.
	if (new URL(request.url ?? "/", "http://localstudio.invalid").pathname === "/index.html") {
		next();
		return;
	}
	response.statusCode = 404;
	response.setHeader("Content-Type", "text/html; charset=utf-8");
	response.end(request.method === "HEAD" ? undefined : notFoundHtml);
};

export function sitePlugin(): Plugin {
	return {
		name: "localstudio-site",
		generateBundle() {
			if (this.environment.name !== "client") return;
			for (const document of agentDocuments()) {
				this.emitFile({ type: "asset", fileName: document.path.slice(1), source: document.body });
			}
			// Cloudflare static asset rules; the Worker applies the same rules to its own responses.
			this.emitFile({ type: "asset", fileName: "_headers", source: headersFile });
			this.emitFile({ type: "asset", fileName: "_redirects", source: redirectsFile });
		},
		configureServer(server) {
			server.middlewares.use(siteMiddleware(true));
			return () => {
				server.middlewares.use(notFoundMiddleware);
			};
		},
		configurePreviewServer(server) {
			server.middlewares.use(siteMiddleware(false));
			return () => {
				server.middlewares.use(notFoundMiddleware);
			};
		},
	};
}
