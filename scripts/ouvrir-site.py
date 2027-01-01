from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser


def main():
    project = Path(__file__).resolve().parents[1]
    handler = partial(SimpleHTTPRequestHandler, directory=str(project))

    # Laisser Windows choisir un port libre, par exemple si le port 8000 est pris.
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        # YouTube refuse de lire certaines vidéos sur une adresse 127.0.0.1
        url = f"http://localhost:{server.server_port}/"
        print(f"HipHopSteps est disponible sur {url}", flush=True)
        print("Ferme cette fenêtre pour arrêter le site.", flush=True)
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
