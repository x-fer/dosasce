#!/usr/bin/env python3
"""Tester za zadatak "Rudolfov božićni radar" (došašće++ 2026).

Pokretanje:  python3 tester.py ulaz.txt izlaz.txt
Ispisuje A, B, P i bodove. Ne treba nikakva dodatna biblioteka.
Kontestis: stdin = sep, input, expected, output, sep -> prints custom:partial:<p> or wa.
"""
import contextlib
import io
import sys
from operator import mul


def greska(poruka):
    print("NEISPRAVAN ODGOVOR:", poruka)
    print("Bodovi: 0")
    sys.exit(1)


def ucitaj_ulaz(put):
    with open(put, encoding="utf-8") as f:
        return parsiraj_ulaz(f.read())


def parsiraj_ulaz(tekst):
    dijelovi = tekst.split()
    if len(dijelovi) != 3:
        sys.exit("Ulaz mora imati tocno tri broja: M N L")
    M, N, L = map(int, dijelovi)
    if M < 1 or N < 1 or not (0 <= L < N):
        sys.exit("Ulaz nije u dopustenom rasponu (M >= 1, N >= 1, 0 <= L < N)")
    return M, N, L


def ucitaj_odgovor(put, M, N):
    try:
        with open(put, encoding="utf-8") as f:
            return parsiraj_odgovor(f.read(), M, N)
    except UnicodeDecodeError:
        greska("datoteka nije obican tekst")


def parsiraj_odgovor(tekst, M, N):
    retci = [r.strip() for r in tekst.splitlines()]
    retci = [r for r in retci if r != ""]  # prazni retci i razmaci na kraju se ne broje
    if len(retci) != M:
        greska(f"ocekivano {M} redaka, a ima ih {len(retci)}")
    S = []
    for i, r in enumerate(retci, 1):
        if len(r) != N:
            greska(f"redak {i} ima {len(r)} znakova, a mora imati tocno {N}")
        losi = set(r) - {"+", "-"}
        if losi:
            greska(f"redak {i} sadrzi nedopusten znak {sorted(losi)[0]!r} (dopusteni su samo + i -)")
        S.append([1 if c == "+" else -1 for c in r])
    return S


def C(a, b, k):
    """Preklapanje: redak b pomaknut za k mjesta u odnosu na redak a."""
    if k >= 0:
        return sum(map(mul, a, b[k:]))
    return sum(map(mul, a[-k:], b))


def faktor(X, Xc, g):
    return 1.0 / (1.0 + (X / Xc) ** g)


def bodovi(A, B, P):
    tA = faktor(A, 28000.0, 1.70)
    tB = faktor(B, 74000.0, 2.85)
    tP = faktor(P, 28.5, 5.20)
    b = 100000.0 * tA ** 0.38 * tB ** 0.35 * tP ** 0.27
    return max(1.0, round(b, 2))


def izracun(M, N, L, S):
    A = B = P = 0
    for u in range(M):
        for k in range(1, N):
            c = C(S[u], S[u], k)
            A += c * c
            P = max(P, abs(c))
    for u in range(M):
        for v in range(u + 1, M):
            for k in range(-(N - 1), N):
                c = C(S[u], S[v], k)
                P = max(P, abs(c))
                if -L <= k <= L:
                    B += c * c
    return A, B, P


def kontestis():
    data = sys.stdin.buffer.read()
    try:
        with contextlib.redirect_stdout(io.StringIO()):
            retci = data.decode("utf-8").splitlines()
            sep = retci[0].strip()
            dijelovi, trenutni = [], None
            for r in retci:
                if r.strip() == sep:
                    if trenutni is not None:
                        dijelovi.append("\n".join(trenutni))
                    trenutni = []
                elif trenutni is not None:
                    trenutni.append(r)
            ulaz, _ocekivano, izlaz = dijelovi
            M, N, L = parsiraj_ulaz(ulaz)
            S = parsiraj_odgovor(izlaz, M, N)
            bod = bodovi(*izracun(M, N, L, S))
    except BaseException:
        print("wa")
        return
    print(f"custom:partial:{round(bod * 100) / 10**7:.7f}")


def main():
    if len(sys.argv) == 1:
        return kontestis()
    if len(sys.argv) != 3:
        sys.exit("Pokretanje: python3 tester.py ulaz.txt izlaz.txt")
    M, N, L = ucitaj_ulaz(sys.argv[1])
    S = ucitaj_odgovor(sys.argv[2], M, N)
    A, B, P = izracun(M, N, L, S)

    print(f"{'A (vlastito preklapanje)':<32}= {A}")
    print(f"{f'B (medusobno, |k| <= {L})':<32}= {B}")
    print(f"{'P (najveci siljak)':<32}= {P}")
    print(f"Bodovi: {bodovi(A, B, P):.2f}")


if __name__ == "__main__":
    main()
