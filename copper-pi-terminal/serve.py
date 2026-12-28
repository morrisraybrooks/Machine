#!/usr/bin/env python3
"""Serve this folder for the fit pages, with caching turned OFF.

Why this exists rather than `python3 -m http.server`:

A plain static server sends no cache headers, so Chrome applies its own
heuristic and holds on to the ES modules. Reloading fit.html?v=57 busts
the cache for the PAGE and not for its imports, because
`import './vulva.js'` carries no query string. The page comes back
fresh and runs the module it already had.

That is not a cosmetic problem. It cost an afternoon: three different
geometries measured byte-identical, which read as a stubborn bug in the
geometry and was nothing of the kind. Every number taken off the page
in that state was describing code that was not running.

Adding ?v= to the import specifier was tried and is worse - it forces
the imports to be dynamic, which moves them after the rest of the
module graph and broke initialisation, so the fit check started
reporting tissue through the bore wall. The page should not have to
know anything about this. Fix it at the server.

    python3 serve.py            # this folder, port 8777
    python3 serve.py 8080       # another port

Then open http://127.0.0.1:8777/fit.html
"""

import functools
import http.server
import os
import sys


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def log_message(self, fmt, *args):      # one line per request is plenty
        sys.stderr.write("%s %s\n" % (self.command, self.path))


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8777
    root = os.path.dirname(os.path.abspath(__file__))
    handler = functools.partial(NoCacheHandler, directory=root)
    print("serving %s on http://127.0.0.1:%d  (no-store)" % (root, port))
    http.server.ThreadingHTTPServer(("127.0.0.1", port), handler).serve_forever()


if __name__ == "__main__":
    main()
