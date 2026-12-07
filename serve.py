# Servidor local: usa el puerto de la variable PORT (o el 1.º argumento, o 8080) y no cachea.
import os, sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

class H(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

port = int(os.environ.get('PORT') or (sys.argv[1] if len(sys.argv) > 1 else 8080))
print('PokeForge en http://localhost:%d' % port, flush=True)
ThreadingHTTPServer(('', port), H).serve_forever()
