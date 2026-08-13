import React, { useEffect } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import "./app.css";
import {usePuterStore} from "~/lib/puter";

// Suppress hydration mismatch warnings caused by browser extensions
if (typeof window !== 'undefined' && import.meta.env.DEV) {
  const originalError = console.error;
  console.error = (...args: any[]) => {
    const errorMsg = args[0]?.toString() || '';
    if (errorMsg.includes('hydrated but some attributes') || errorMsg.includes('Hydration failed')) {
      return;
    }
    originalError(...args);
  };
}

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='75' font-size='75' font-weight='bold' fill='%23000'>R</text></svg>" },
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { init } = usePuterStore();

  useEffect(() => {
    init();

    // Suppress Puter-related and Chatbase console errors for better UX
    const originalConsoleError = console.error;
    console.error = (...args: any[]) => {
      const errorMsg = args[0]?.toString() || '';
      
      // Filter out known Puter errors that are handled gracefully
      if (
        errorMsg.includes('message channel closed') ||
        errorMsg.includes('404 (Not Found)') ||
        errorMsg.includes('favicon.ico') ||
        errorMsg.includes('api.puter.com') ||
        errorMsg.includes('Failed to load resource') ||
        errorMsg.includes('WebSocket connection') ||
        errorMsg.includes('AI analysis error') ||
        errorMsg.includes('chatbase') ||
        errorMsg.includes('Content Security Policy') ||
        errorMsg.includes('socket.io') ||
        errorMsg.includes('Unexpected response code: 400') ||
        (typeof args[0] === 'object' && !errorMsg)
      ) {
        // Silently ignore these errors - they're handled by our error states
        return;
      }
      
      // Log all other errors normally
      originalConsoleError.apply(console, args);
    };

    return () => {
      // Restore original console.error on cleanup
      console.error = originalConsoleError;
    };
  }, [init]);

  useEffect(() => {
    // Inject Chatbase chatbot embed script client-side
    if (typeof document === 'undefined') return;

    const chatbotId = '_6s85eyDIU1oYtvHEFAuA';
    
    // Check if already loaded
    if (document.getElementById('chatbase-inline-snippet')) return;
    
    const snippet = `(function(){if(!window.chatbase||window.chatbase("getState")!=="initialized"){window.chatbase=(...arguments)=>{if(!window.chatbase.q){window.chatbase.q=[]}window.chatbase.q.push(arguments)};window.chatbase=new Proxy(window.chatbase,{get(target,prop){if(prop==="q"){return target.q}return(...args)=>target(prop,...args)}})}const onLoad=function(){const script=document.createElement("script");script.src="https://www.chatbase.co/embed.min.js";script.id="${chatbotId}";script.domain="www.chatbase.co";document.body.appendChild(script)};if(document.readyState==="complete"){onLoad()}else{window.addEventListener("load",onLoad)}})();`;

    const s = document.createElement('script');
    s.type = 'text/javascript';
    s.id = 'chatbase-inline-snippet';
    s.text = snippet;
    document.body.appendChild(s);

    return () => {
      try {
        const el = document.getElementById('chatbase-inline-snippet');
        if (el && el.parentNode) el.parentNode.removeChild(el);
        const remote = document.getElementById(chatbotId);
        if (remote && remote.parentNode) remote.parentNode.removeChild(remote);
      } catch (e) {
        // ignore cleanup errors
      }
    };
  }, []);

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script src="https://js.puter.com/v2/"></script>
        <Meta />
        <Links />
      </head>
      <body>
  {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
