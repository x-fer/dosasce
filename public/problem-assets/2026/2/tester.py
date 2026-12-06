#!/usr/bin/env python3
"""Tester za "Božićni sajam". Upotreba: python3 tester.py input.txt odgovor.txt
Sve se računa u cijelim brojevima. Ne treba nikakve dodatne biblioteke.
Kontestis: stdin = sep, input, expected, output, sep -> prints custom:partial:<p> or wa."""
import contextlib
import io
import sys

C, K = 12, 80                      # toplih gostiju po grijalici, cijena grijalice


def ucitaj_ulaz(put):
    return parsiraj_ulaz(open(put, encoding="utf-8").read())


def parsiraj_ulaz(tekst):
    L = tekst.split("\n")
    N, S = map(int, L[0].split())
    karta = [L[1 + i].strip() for i in range(N)]
    D = list(map(int, L[1 + N].split()))
    V = list(map(int, L[2 + N].split()))
    standovi = [tuple(map(int, L[3 + N + i].split())) for i in range(S)]
    return N, S, karta, D, V, standovi


def neispravan(poruka):
    print("NEISPRAVAN ODGOVOR:", poruka)
    print("Bodovi: 0")
    sys.exit(1)


DOPUSTENI_BAJTOVI = set(b"0123456789 \t\r\n")
NAJVECA_DATOTEKA = 5_000_000          # bajtova; ispravan odgovor ima manje od 1 MB


def procitaj_odgovor(put, N, S):
    """Strogo čitanje: samo ASCII znamenke, razmak, tab i prijelaz reda.
    Sve ostalo (Unicode znamenke, minus, plus, točka, BOM, čudni razmaci...) je neispravno."""
    with open(put, "rb") as f:
        sirovo = f.read(NAJVECA_DATOTEKA + 1)
    return parsiraj_odgovor(sirovo, N, S)


def parsiraj_odgovor(sirovo, N, S):
    if len(sirovo) > NAJVECA_DATOTEKA:
        neispravan("datoteka je prevelika")
    if sirovo.startswith(b"\xef\xbb\xbf"):   # UTF-8 BOM koji dodaju neki editori
        sirovo = sirovo[3:]
    losi = set(sirovo) - DOPUSTENI_BAJTOVI
    if losi:
        poz = next(i for i, b in enumerate(sirovo) if b in losi)
        redak = sirovo[:poz].count(b"\n") + 1
        neispravan(f"nedopušten znak (bajt {sirovo[poz]}) u retku {redak}; smiju samo znamenke 0-9, razmaci i novi redovi")
    tekst = sirovo.decode("ascii").replace("\r\n", "\n").replace("\r", "\n")
    retci = tekst.rstrip(" \t\n").split("\n")

    def brojevi(k, koliko):
        if k >= len(retci):
            neispravan(f"nedostaje redak {k + 1}")
        dijelovi = retci[k].replace("\t", " ").split(" ")
        dijelovi = [d for d in dijelovi if d != ""]
        if len(dijelovi) != koliko:
            neispravan(f"redak {k + 1} mora imati točno {koliko} broja")
        if any(len(d) > 9 for d in dijelovi):
            neispravan(f"redak {k + 1}: broj je predug")
        return [int(d) for d in dijelovi]      # samo ASCII znamenke, provjereno gore

    polozaji = []
    for i in range(S):
        r, c, o = brojevi(i, 3)
        if (r, c, o) != (0, 0, 0) and not (1 <= r <= N and 1 <= c <= N and o in (0, 1)):
            neispravan(f"redak {i + 1}: r i c moraju biti od 1 do N, o 0 ili 1 (ili 0 0 0)")
        polozaji.append((r, c, o))
    (H,) = brojevi(S, 1)
    if not 0 <= H <= N * N:
        neispravan("broj grijalica mora biti od 0 do N*N")
    if len(retci) != S + 1 + H:
        neispravan(f"odgovor ima {len(retci)} redaka, a mora imati {S + 1 + H}")
    grijalice = []
    for j in range(H):
        r, c = brojevi(S + 1 + j, 2)
        if not (1 <= r <= N and 1 <= c <= N):
            neispravan(f"redak {S + 2 + j}: r i c moraju biti od 1 do N")
        grijalice.append((r, c))
    return polozaji, grijalice


def bodovanje(N, S, karta, D, V, standovi, polozaji, grijalice, detalji=False):
    vlasnik = {}                       # polje -> štand
    postavljeni = []
    for i, (r, c, o) in enumerate(polozaji):
        if r == 0:
            continue
        a, b, p, t = standovi[i]
        h, w = (a, b) if o == 0 else (b, a)
        polja = [(r + x, c + y) for x in range(h) for y in range(w)]
        if any(not (1 <= x <= N and 1 <= y <= N) or karta[x - 1][y - 1] != "." or (x, y) in vlasnik
               for x, y in polja):
            continue                   # izlazi, dira # ili stazu, ili se preklapa: ignorira se
        for q in polja:
            vlasnik[q] = i
        postavljeni.append(i)
    grij = set()
    for r, c in grijalice:
        if karta[r - 1][c - 1] != "." or (r, c) in vlasnik or (r, c) in grij:
            continue
        grij.add((r, c))
    w = {i: 0 for i in postavljeni}
    u = {i: 0 for i in postavljeni}
    for x in range(1, N + 1):
        for y in range(1, N + 1):
            if karta[x - 1][y - 1] == "#" or (x, y) in vlasnik:
                continue
            susjedi = {vlasnik[q] for q in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)) if q in vlasnik}
            if not susjedi:
                continue
            for i in susjedi:
                if (x, y) in grij:
                    w[i] += C
                else:
                    u[i] += 12 // len(susjedi)
    posluzeno = [0, 0, 0]
    redci = []
    for i in postavljeni:
        a, b, p, t = standovi[i]
        s = min(p, u[i], p // 8 + w[i])
        posluzeno[t] += s
        redci.append((i + 1, p, w[i], u[i], s))
    P = sum(V[t] * min(D[t], posluzeno[t]) for t in range(3)) - K * len(grij)
    Pmax = sum(V[t] * D[t] for t in range(3))
    bodovi = 1 + (99999 * max(0, P)) // Pmax
    return dict(postavljeni=len(postavljeni), grijalice=len(grij), posluzeno=posluzeno,
                P=P, Pmax=Pmax, bodovi=bodovi, redci=redci)


def kontestis():
    data = sys.stdin.buffer.read()
    sep = data.split(b"\n", 1)[0] + b"\n"
    try:
        with contextlib.redirect_stdout(io.StringIO()):
            _, inp, _expected, output, _ = data.split(sep)
            ulaz = parsiraj_ulaz(inp.decode("utf-8"))
            polozaji, grijalice = parsiraj_odgovor(output, ulaz[0], ulaz[1])
            bodovi = bodovanje(*ulaz, polozaji, grijalice)["bodovi"]
    except BaseException:
        print("wa")
        return
    print(f"custom:partial:{bodovi / 100000:.6f}")


def main():
    if len(sys.argv) == 1:
        kontestis()
        return
    if len(sys.argv) != 3:
        print("Upotreba: python3 tester.py input.txt odgovor.txt")
        sys.exit(2)
    N, S, karta, D, V, standovi = ucitaj_ulaz(sys.argv[1])
    try:
        polozaji, grijalice = procitaj_odgovor(sys.argv[2], N, S)
    except SystemExit:
        raise
    except Exception as e:                 # npr. datoteka ne postoji
        neispravan(f"ne mogu pročitati odgovor ({type(e).__name__})")
    r = bodovanje(N, S, karta, D, V, standovi, polozaji, grijalice)
    print(f"Postavljeno štandova: {r['postavljeni']} od {S}")
    print(f"Postavljeno grijalica: {r['grijalice']}")
    for t, ime in enumerate(("piće", "hrana", "slatkiši")):
        print(f"Vrsta {t} ({ime}): posluženo {r['posluzeno'][t]}, potražnja {D[t]}")
    print(f"P = {r['P']}, Pmax = {r['Pmax']}")
    print(f"Bodovi = 1 + 99999 * {max(0, r['P'])} // {r['Pmax']} = {r['bodovi']}")


if __name__ == "__main__":
    main()
