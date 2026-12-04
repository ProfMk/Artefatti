# Gli artefatti degli dèi (nome provvisorio)

Documento di progetto. Claude Code: leggilo prima di ogni lavoro.

## Che cos'è
Gioco di strategia tranquillo, 2D, a turni, per un solo giocatore, nel browser. Esplorazione, scoperta e progresso senza fretta. Ispirato nello spirito a Civilization, Anno 1404 e Genesia, con nomi, grafica e musica originali o con licenza libera.

**Storia.** In un lontano passato gli dèi combatterono e persero degli artefatti, sparsi per il mondo. Dei sacerdoti fonderanno un culto, una loggia che controlla i governanti per ritrovarli attraverso le epoche e restaurare il dominio degli dèi sulla terra.

## Come lavoriamo
- Rispondi in italiano. Testi del gioco in italiano.
- Un compito alla volta, nell'ordine indicato. Alla fine di ogni compito il gioco deve partire.
- Alla fine di ogni compito: spiega in modo semplice cosa hai fatto e come provarlo, poi fermati.
- Prima il divertimento, poi la grafica: quadratini, lettere o emoji.
- Se un'idea allarga troppo il lavoro, dillo e mettila in "Più avanti".
- Non cambiare le regole senza chiedere.

## Scelte tecniche
- **TypeScript**: JavaScript con i controlli sui tipi, che segnala molti errori prima di giocare.
- **Vite**: avvia il gioco nel browser e ricarica a ogni modifica.
- **Canvas 2D**, senza librerie di gioco: per una griglia a turni basta. Phaser si valuterà nella tappa 3.
- **Vitest**: prove automatiche delle regole.
- Computer: Windows. Comandi adatti a Windows.
- Regole separate dal disegno:
  - `src/regole/` logica pura, senza browser
  - `src/vista/` disegno e clic
  - `src/config.ts` tutti i numeri del gioco, in un solo posto
- Numeri casuali con un seme, per poter rigiocare la stessa mappa.

---

# Regole della prima epoca

I numeri sono valori di partenza, da correggere giocando. L'etichetta [T1] o [T2] indica la tappa in cui si costruisce.

## Mappa [T1]
- Griglia 20 x 20.
- Terreni: **prato**, **bosco**, **collina**, **acqua** (non attraversabile).
- L'accampamento (fuoco e capanna) è vicino al centro, su un prato.
- Entro 3 caselle dall'accampamento ci sono almeno 3 prati e 3 boschi.
- Tutte le caselle di terra sono raggiungibili.
- Nebbia: all'inizio si vede solo entro 2 caselle dall'accampamento. Una casella scoperta resta visibile.
- Le distanze si contano a passi in orizzontale e verticale, senza diagonali.

## Tribù e mestieri [T1]
5 persone. Ogni turno ognuna ha un mestiere o riposa.

| Mestiere | Dove | Produce per turno |
|---|---|---|
| Raccoglitore | prato | 2 cibo, sicuro |
| Cacciatore | bosco | 6 cibo oppure niente (50%) |
| Taglialegna | bosco | 2 legna |
| Esploratore | ovunque sulla terra | si muove fino a 3 passi e scopre entro 2 caselle |

- Raccoglitori, cacciatori e taglialegna lavorano su caselle **scoperte**, entro **4 passi** dall'accampamento.
- Una persona per casella.
- L'incarico resta finché non lo cambi.
- La collina non produce niente nella tappa 1.

## Riserve delle caselle [T1]
- Prato: 20 cibo.
- Bosco: 30 legna e, a parte, 30 selvaggina (il cibo dei cacciatori).
- Quando una riserva finisce, la persona resta senza incarico e il gioco avvisa.
- La ricrescita arriva con le stagioni (tappa 2).

## Il turno [T1]
Il giocatore assegna gli incarichi, muove l'esploratore e preme **Fine turno**. Poi, in ordine:
1. Si produce.
2. La tribù mangia: 1 cibo per persona.
3. Il fuoco consuma 1 legna.
4. Il diario dice cosa è successo.

**Fame e freddo.** Se il cibo non basta, si consuma quello che c'è. Se manca la legna, il fuoco si spegne. Dopo 2 turni di fila di fame, o 2 di fuoco spento, una persona lascia la tribù e il conteggio riparte. Con 0 persone la partita finisce.

**Partenza:** 15 cibo, 5 legna.

## Obiettivo del prototipo [T1]
Al turno 30: tutte e 5 le persone, almeno **60 cibo** e **25 legna**. "La tribù è pronta per l'inverno." Se non ci riesci, puoi ricominciare; puoi anche continuare a giocare.

## Stagioni e inverno [T2]
- 10 turni per stagione: primavera, estate, autunno, inverno.
- Inverno: i prati non danno cibo, la caccia riesce 1 volta su 3, il fuoco consuma 3 legna.
- Primavera: prati e selvaggina si ricostituiscono; il bosco recupera 10 legna, fino al massimo di 30.

## Scoperte [T2]
| Scoperta | Come si ottiene | Effetto |
|---|---|---|
| Selce | l'esploratore trova una collina con selce | taglialegna +1 |
| Pesca | accumulare 40 cibo | nuovo mestiere sull'acqua vicina alla riva, anche d'inverno |
| Argilla | l'esploratore trova un banco d'argilla | giare: scorta per l'inverno |
| Agricoltura | giare + una primavera | campi che si raccolgono in autunno |

Gli effetti di giare e campi vanno definiti prima di iniziare la tappa 2.

## Il primo artefatto [T2]
- Un frammento che brilla, nascosto ad almeno 8 passi dall'accampamento.
- Lo sciamano fa sogni strani che indicano la direzione.
- Quando l'esploratore lo trova, nasce il culto.
- L'epoca si conclude con il frammento trovato e il primo inverno superato.

---

# Tappa 1: prototipo

Un compito alla volta. Dopo ogni compito, un commit con Git.

### 1. Il progetto parte
Crea il progetto con Vite e TypeScript in questa cartella, senza cancellare `CLAUDE.md`. Aggiungi Vitest, un `.gitignore` e inizializza Git.
**Fatto quando:** `npm run dev` mostra il titolo del gioco nel browser e `npm test` passa.

### 2. La mappa
Genera la griglia con i quattro terreni e l'accampamento, seguendo le regole. Mostra il seme e un pulsante "Nuova mappa".
**Fatto quando:** lo stesso seme dà la stessa mappa; le prove controllano risorse vicine e caselle raggiungibili.

### 3. La nebbia e l'esploratore
Nebbia, selezione dell'esploratore, caselle raggiungibili evidenziate, movimento con un clic.
**Fatto quando:** l'esploratore non supera 3 passi per turno, non attraversa l'acqua e la nebbia si apre.

### 4. La tribù e i mestieri
Elenco delle 5 persone; assegnazione di mestiere e casella con il mouse. Informazioni sulla casella selezionata.
**Fatto quando:** non si possono fare incarichi vietati dalle regole e il gioco dice perché.

### 5. Il turno
Pulsante "Fine turno", produzione, consumo, riserve, contatore di cibo, legna e turno, diario.
**Fatto quando:** le prove coprono produzione, consumo e riserva esaurita.

### 6. Fame, freddo, obiettivo
Perdita di persone, fine partita, obiettivo del turno 30, pulsante "Ricomincia".
**Fatto quando:** si può vincere e perdere una partita intera.

### 7. Prova di gioco
Non aggiungere funzioni. Correggi gli errori e rendi leggibile lo schermo.
**Fatto quando:** ho giocato tre partite e annotato risposte a: ho scelte vere a ogni turno? esplorare conviene? mi viene voglia di rigiocare?

**Fuori dalla tappa 1:** stagioni, scoperte, artefatto, salvataggio, musica, grafica.

---

# Più avanti
- Crescita della popolazione e nuovi edifici
- La loggia e i governanti
- Epoche successive
- Catene di produzione, commercio, bisogni degli abitanti
- Altri popoli pacifici
