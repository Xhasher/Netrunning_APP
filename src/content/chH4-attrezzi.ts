// Campagna ETHICAL HACKING · capitolo H4 · Attrezzi propri.
// Le corporazioni hanno eserciti di tecnici; la Ghostline ha gli script. Variabili, cicli,
// condizioni, il primo script con argomenti, Python per contare nei registri, e infine
// l'attrezzo che la Ghostline regala alle cliniche: un controllo dei tre difetti di fabbrica
// del portale MedNet, che ogni clinica può lanciare sul proprio portale.

import type { ShellEvent } from '../engine/types';
import type { Shell } from '../engine/shell';
import type { Chapter } from '../game/types';

const V = 30;
const fileHas = (sh: Shell, rel: string, re: RegExp) => {
  const f = sh.fs.get(`${sh.home}/${rel}`);
  return !!f && f.type === 'file' && re.test(f.content);
};
const scriptRan = (re: RegExp) => (ev: ShellEvent, sh: Shell) => {
  if (ev.type !== 'script' || !ev.ok) return false;
  const n = sh.fs.get(ev.path);
  return !!n && n.type === 'file' && re.test(n.content);
};

export const CHH4: Chapter = {
  id: 'chH4',
  code: 'H4',
  title: 'Attrezzi propri',
  subtitle: 'Bash e Python per chi lavora senza i soldi delle corporazioni',
  skipIf: ['ch05', 'chPY'],
  missions: [
    // ------------------------------------------------------------------ H4.1
    {
      id: 'chH4-m1',
      title: 'Variabili e cicli',
      tagline: 'Dare un nome ai valori, mettere in una variabile il risultato di un comando, ripetere con for.',
      xp: 200,
      steps: [
        {
          kind: 'lesson',
          title: 'Eserciti e script',
          body: `@vex: MedNet ha trecento tecnici. Noi siamo in quattro. Se controlliamo le cose a mano, comando per comando, perdiamo. Per questo chi lavora come noi **automatizza**: scrive i comandi una volta, in uno **script**, e lascia che il deck li ripeta.

@juno: Tre ingredienti, e li hai quasi tutti già visti:
- le **variabili**: un nome che contiene un valore. Si crea con \`NOME=valore\` (niente spazi attorno all'uguale) e si legge con \`$NOME\`
- la **sostituzione di comando**: \`$(comando)\` viene sostituito con ciò che il comando stampa. Così il risultato di un comando finisce in una variabile
- il **ciclo** \`for\`: ripete gli stessi comandi per ogni elemento di una lista

\`\`\`
for h in uno due tre; do echo "ciao $h"; done
\`\`\`

si legge: "per ogni \`h\` della lista, fai (\`do\`) l'echo; fatto (\`done\`)". A ogni giro, \`h\` contiene l'elemento di turno.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Un nome per il bersaglio',
          body: `Metti l'indirizzo del bersaglio in una variabile e usala:

\`\`\`
BERSAGLIO=portale.lab
echo "Oggi controllo $BERSAGLIO"
\`\`\`

Se domani il bersaglio cambia, cambi una riga sola.`,
          objective: 'Crea la variabile BERSAGLIO e usala in un echo.',
          hints: ['BERSAGLIO=portale.lab', 'echo "Oggi controllo $BERSAGLIO"'],
          check: (ev) => ev.type === 'command' && ev.name === 'echo' && ev.args.join(' ').includes('portale.lab'),
          solve: ['BERSAGLIO=portale.lab', 'echo "Oggi controllo $BERSAGLIO"'],
          success: `La shell ha sostituito \`$BERSAGLIO\` con il suo valore **prima** di eseguire echo. Attenzione alle virgolette: tra virgolette doppie le variabili si espandono, tra singole no.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Tre porte in un colpo',
          body: `Controlla se la porta 22 (SSH) è aperta su tutti e tre i dispositivi del laboratorio, con un solo comando:

\`\`\`
for h in router.lab portale.lab nas.lab; do nc -zv $h 22; done
\`\`\`

Su quanti dispositivi la 22 è aperta? Invia il numero.`,
          objective: 'Conta con un ciclo su quanti dispositivi del laboratorio è aperta la porta 22.',
          hints: ['for h in router.lab portale.lab nas.lab; do nc -zv $h 22; done', 'portale e nas: flag 2'],
          answer: ['2', 'due'],
          solve: ['for h in router.lab portale.lab nas.lab; do nc -zv $h 22; done', 'flag 2'],
          success: `**Due**: portale e archivio. Il router risponde "Connection refused". Tre controlli, una riga. Con trenta dispositivi, la riga sarebbe lunga uguale.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Il risultato in una variabile',
          body: `Conta quante richieste ha fatto l'indirizzo di Ghiaccio Nero sul portale della clinica, e metti il numero in una variabile:

\`\`\`
N=$(grep -c 203.0.113.66 clinica/var/log/portale.log)
echo "Richieste di Ghiaccio Nero: $N"
\`\`\`

(\`grep -c\` conta le righe che contengono il testo.) Invia il numero con \`flag\`.`,
          objective: 'Metti in una variabile il conteggio delle richieste di 203.0.113.66.',
          hints: ['N=$(grep -c 203.0.113.66 clinica/var/log/portale.log)', 'echo $N, poi flag 15'],
          answer: ['15', 'quindici'],
          solve: ['N=$(grep -c 203.0.113.66 clinica/var/log/portale.log)', 'echo "Richieste di Ghiaccio Nero: $N"', 'flag 15'],
          success: `**15**, come avevi contato a mano nel capitolo H1. Ma ora il numero è in una variabile: lo puoi confrontare con una soglia, scrivere in un rapporto, usare in un allarme.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Vuoi mettere il nome del portale in una variabile HOST. Quale riga è giusta?',
          options: ['HOST=portale.lab', 'HOST = portale.lab', '$HOST=portale.lab', 'set HOST portale.lab'],
          correct: 0,
          explain: `Niente spazi attorno all'uguale, e niente \`$\` quando la crei: il \`$\` serve solo per leggerla.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Cosa fa `N=$(wc -l < file)`?',
          options: ['Mette in N il numero di righe del file', 'Scrive il numero di righe nel file N', 'Crea un file con il nome N', 'Conta le variabili del file'],
          correct: 0,
          explain: `\`$(...)\` viene sostituito con ciò che il comando stampa, e l'assegnazione lo mette nella variabile.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'In `for h in a b c; do echo $h; done`, quante volte gira il ciclo?',
          options: ['Tre volte, una per elemento', 'Una volta sola, con tutti e tre', 'Finché non lo fermi a mano', 'Nessuna: manca un numero'],
          correct: 0,
          explain: `Il ciclo ripete i comandi tra \`do\` e \`done\` per ogni elemento della lista.`,
        },
      ],
      recap: [
        ['NOME=valore / $NOME', 'creare e leggere una variabile'],
        ['$(comando)', 'il risultato di un comando, al suo posto'],
        ['for x in lista; do ...; done', 'ripetere per ogni elemento'],
        ['grep -c', 'quante righe contengono il testo'],
      ],
    },

    // ------------------------------------------------------------------ H4.2
    {
      id: 'chH4-m2',
      title: 'Il primo strumento',
      tagline: 'Uno script con l\'editor, lo shebang, gli argomenti $1 e un controllo delle porte riutilizzabile.',
      xp: 250,
      steps: [
        {
          kind: 'lesson',
          title: 'Uno script',
          body: `@juno: Uno **script** è un file di testo con dei comandi, uno per riga. Lo scrivi una volta con un editor (\`nano\`) e lo lanci quando vuoi.

\`\`\`
#!/bin/bash
# porte.sh: controlla le porte più comuni di un dispositivo
for p in 22 23 80 443 2323 8443; do
  nc -zv $1 $p
done
\`\`\`

- la prima riga, \`#!/bin/bash\` (si chiama **shebang**), dice quale programma deve eseguire il file
- le righe con \`#\` sono **commenti**: note per chi legge
- \`$1\` è il **primo argomento**: ciò che scrivi dopo il nome dello script. \`$2\` il secondo, e così via

Per lanciarlo come un comando vero serve il permesso di esecuzione: \`chmod +x porte.sh\`, poi \`./porte.sh portale.lab\` (\`./\` vuol dire "nella cartella in cui sei").

?? Nell'editor del deck tocchi **Salva** ed **Esci**. Nel nano vero: Ctrl+O per salvare, Ctrl+X per uscire.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Scrivi porte.sh',
          body: `Crea lo script nella tua home:

\`\`\`
nano porte.sh
\`\`\`

Scrivi le righe della lezione (shebang, ciclo sulle porte, \`nc -zv $1 $p\`), salva, poi rendilo eseguibile e lancialo sul portale:

\`\`\`
chmod +x porte.sh
./porte.sh portale.lab
\`\`\`

Quante delle sei porte controllate sono aperte? Invia il numero.`,
          objective: 'Scrivi porte.sh con un argomento e lancialo sul portale: conta le porte aperte.',
          hints: ['Nello script serve $1 come bersaglio e il ciclo for sulle porte', 'Aperte: 22, 80, 2323, 8443: flag 4'],
          answer: ['4', 'quattro'],
          solve: ['@nano porte.sh|#!/bin/bash\n# porte.sh: controlla le porte più comuni di un dispositivo\nfor p in 22 23 80 443 2323 8443; do\n  nc -zv $1 $p\ndone\n', 'chmod +x porte.sh', './porte.sh portale.lab', 'flag 4'],
          success: `**Quattro**: 22, 80, 2323, 8443. La 23 e la 443 sono chiuse. E adesso hai uno strumento: \`./porte.sh nas.lab\`, \`./porte.sh router.lab\`... lo stesso script, bersagli diversi.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Stesso strumento, altro bersaglio',
          body: `Lancia lo stesso script sull'archivio della Ghostline:

\`\`\`
./porte.sh nas.lab
\`\`\`

Quante delle sei porte sono aperte lì?`,
          objective: 'Usa porte.sh su nas.lab e conta le porte aperte.',
          hints: ['./porte.sh nas.lab', 'Solo la 22, delle sei: flag 1'],
          answer: ['1', 'una', 'uno'],
          solve: ['./porte.sh nas.lab', 'flag 1'],
          success: `**Una**, la 22 (la 445 non è nella lista dello script). Uno strumento è utile anche per quello che **non** controlla: sapere i suoi limiti fa parte del lavoro. Per l'archivio servirebbe aggiungere la 445 alla lista.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Lanci `./porte.sh portale.lab`. Dentro lo script, cosa contiene `$1`?',
          options: ['portale.lab', './porte.sh', 'Il numero della porta', 'Niente: è vuoto'],
          correct: 0,
          explain: `\`$1\` è il primo argomento, \`$0\` il nome dello script.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Lanci `./porte.sh` e ricevi `Permission denied`, ma il file è tuo. Perché?',
          options: ['Manca il permesso di esecuzione', 'Lo script è scritto male', 'Il file è troppo grande', 'Serve essere root per gli script'],
          correct: 0,
          explain: `Serve \`chmod +x porte.sh\`. In alternativa \`bash porte.sh\` lo esegue leggendolo.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Lo script della Ghostline comincia con `#!/bin/bash`. A cosa serve quella riga?',
          options: ['Dice quale programma esegue lo script', 'È un commento senza effetto', 'Rende lo script eseguibile', 'Protegge lo script con una password'],
          correct: 0,
          explain: `È lo **shebang**. Per eseguirlo direttamente serve comunque \`chmod +x\`.`,
        },
      ],
      recap: [
        ['script', 'comandi in un file, da rilanciare quando vuoi'],
        ['#!/bin/bash', 'lo shebang: chi esegue il file'],
        ['$1, $2', 'gli argomenti dello script'],
        ['chmod +x / ./script', 'renderlo eseguibile / lanciarlo dalla cartella attuale'],
      ],
    },

    // ------------------------------------------------------------------ H4.3
    {
      id: 'chH4-m3',
      title: 'Decidere',
      tagline: 'Condizioni con if, il codice di uscita dei comandi e && per fare una cosa solo se la precedente è riuscita.',
      xp: 250,
      steps: [
        {
          kind: 'lesson',
          title: 'Se... allora',
          body: `@vex: Uno strumento utile non elenca: **decide**. "Se la porta di assistenza è aperta, avvisa." Due modi:

**if** con una condizione tra parentesi quadre, con gli spazi dentro:

\`\`\`
if [ $N -gt 10 ]; then echo "troppe"; else echo "ok"; fi
\`\`\`

\`-gt\` vuol dire "maggiore di" (*greater than*); poi \`-lt\` minore, \`-eq\` uguale. Per i file: \`[ -f FILE ]\` (esiste).

**&&** tra due comandi: il secondo parte **solo se il primo è riuscito**. Ogni comando, finendo, lascia un **codice di uscita**: 0 se è andato bene, un altro numero se è fallito. \`nc -zv\` esce con 0 se la porta è aperta.

\`\`\`
nc -zv portale.lab 2323 && echo "ASSISTENZA MEDNET APERTA"
\`\`\``,
        },
        {
          kind: 'task',
          since: V,
          title: 'L\'allarme',
          body: `Fai stampare un avviso **solo se** la porta di assistenza MedNet è aperta:

\`\`\`
nc -zv portale.lab 2323 && echo "ASSISTENZA MEDNET APERTA"
\`\`\`

Poi prova lo stesso comando su \`nas.lab\`: l'avviso non deve comparire.`,
          objective: 'Stampa un avviso solo se la porta 2323 del portale è aperta.',
          hints: ['nc -zv portale.lab 2323 && echo "ASSISTENZA MEDNET APERTA"'],
          check: (ev) => ev.type === 'command' && ev.name === 'echo' && /assistenza/i.test(ev.args.join(' ')),
          solve: ['nc -zv portale.lab 2323 && echo "ASSISTENZA MEDNET APERTA"', 'nc -zv nas.lab 2323 && echo "ASSISTENZA MEDNET APERTA"'],
          success: `Sul portale l'avviso compare; sull'archivio no, perché \`nc\` fallisce e \`&&\` ferma tutto. È il modo più semplice di far decidere il deck.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Troppe porte?',
          body: `Conta le porte aperte del portale con nmap e decidi se sono troppe. \`grep -c open\` conta le righe con "open":

\`\`\`
APERTE=$(nmap portale.lab | grep -c open)
if [ $APERTE -gt 2 ]; then echo "Troppe porte aperte: $APERTE"; else echo "Porte aperte: $APERTE"; fi
\`\`\`

Quante porte conta la variabile? Invia il numero.`,
          objective: 'Conta in una variabile le porte aperte del portale e usa un if.',
          hints: ['APERTE=$(nmap portale.lab | grep -c open)', 'flag 4'],
          answer: ['4', 'quattro'],
          solve: ['APERTE=$(nmap portale.lab | grep -c open)', 'if [ $APERTE -gt 2 ]; then echo "Troppe porte aperte: $APERTE"; else echo "Porte aperte: $APERTE"; fi', 'flag 4'],
          success: `**4**, più della soglia: "Troppe porte aperte". Un portale per le prenotazioni ha bisogno di una porta sola, la 80 (meglio la 443, cifrata). Le altre tre sono porte lasciate aperte di fabbrica.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Cosa fa `comando1 && comando2`?',
          options: ['Esegue comando2 solo se comando1 riesce', 'Esegue i due comandi insieme', 'Esegue comando2 solo se comando1 fallisce', 'Salva l\'output di comando1 in comando2'],
          correct: 0,
          explain: `\`&&\` guarda il codice di uscita: 0 (riuscito) fa partire il secondo comando.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Perché `if [$N -gt 2]` dà errore?',
          options: ['Servono gli spazi dentro le quadre', 'Manca il punto e virgola finale', 'N deve essere scritto minuscolo', '-gt funziona solo con le parole'],
          correct: 0,
          explain: `\`[\` è un comando vero e proprio: senza spazi, la shell legge \`[$N\` come una parola sola.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Che codice di uscita lascia un comando andato a buon fine?',
          options: ['0', '1', '-1', '200'],
          correct: 0,
          explain: `0 vuol dire "tutto bene", qualsiasi altro numero è un errore. È il contrario di quello che ci si aspetterebbe, ed è così da sempre.`,
        },
      ],
      recap: [
        ['if [ ... ]; then ...; fi', 'decidere con una condizione'],
        ['-gt / -lt / -eq / -f', 'maggiore / minore / uguale / il file esiste'],
        ['codice di uscita', '0 riuscito, altro numero fallito'],
        ['&&', 'il secondo comando solo se il primo riesce'],
      ],
    },

    // ------------------------------------------------------------------ H4.4
    {
      id: 'chH4-m4',
      title: 'Il serpente',
      tagline: 'Python per contare nei registri: print, variabili, file, split e Counter.',
      xp: 250,
      steps: [
        {
          kind: 'lesson',
          title: 'Perché Python',
          body: `@juno: Bash è perfetto per incollare comandi. Quando devi contare, confrontare e ricordare su migliaia di righe, si usa **Python**: si legge quasi come l'inglese, ha una libreria enorme già pronta, e quasi tutti gli strumenti di sicurezza sono scritti o si comandano in Python.

Due modi di usarlo:
- \`python3 -c "codice"\` esegue una riga al volo
- \`python3 nome.py\` esegue uno script

Le basi per oggi:

\`\`\`
with open("clinica/var/log/portale.log") as f:   # apre il file e lo richiude da solo
    for riga in f:                                # una riga alla volta
        ip = riga.split()[0]                      # spezza sugli spazi, prende il primo pezzo
\`\`\`

- \`riga.split()\` spezza la riga sugli spazi e dà una **lista** di parole; \`[0]\` è la prima (si conta da zero)
- i **rientri** (4 spazi) non sono estetica: dicono a Python cosa sta dentro il \`for\`
- \`Counter\`, dal modulo \`collections\`, conta quante volte compare ogni cosa; \`.most_common(1)\` dà la più frequente`,
        },
        {
          kind: 'task',
          since: V,
          title: 'La prima riga',
          body: `Fai stampare a Python una frase, al volo:

\`\`\`
python3 -c "print('La Ghostline è in linea')"
\`\`\`

Le virgolette doppie esterne sono per la shell, le singole interne per Python.`,
          objective: 'Esegui una riga di Python con print.',
          hints: ['python3 -c "print(\'La Ghostline è in linea\')"'],
          check: (ev) => ev.type === 'command' && ev.name === 'python3' && ev.ok,
          solve: ['python3 -c "print(\'La Ghostline è in linea\')"'],
          success: `La tua prima riga di Python. Ora uno script vero.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Chi bussa più forte, in Python',
          body: `Scrivi \`conta_ip.py\`: legge il registro del portale della clinica, conta le richieste per indirizzo con un \`Counter\` e stampa il più frequente.

\`\`\`
nano conta_ip.py
\`\`\`

\`\`\`
from collections import Counter
conta = Counter()
with open("clinica/var/log/portale.log") as f:
    for riga in f:
        conta[riga.split()[0]] += 1
print(conta.most_common(1))
\`\`\`

Poi \`python3 conta_ip.py\`. Quale indirizzo stampa? Invialo con \`flag\`.`,
          objective: 'Scrivi conta_ip.py e trova l\'indirizzo più frequente nel registro del portale.',
          hints: ['Copia lo script della consegna in nano conta_ip.py, poi python3 conta_ip.py', 'flag 203.0.113.66'],
          answer: ['203.0.113.66'],
          solve: ['@nano conta_ip.py|from collections import Counter\nconta = Counter()\nwith open("clinica/var/log/portale.log") as f:\n    for riga in f:\n        conta[riga.split()[0]] += 1\nprint(conta.most_common(1))\n', 'python3 conta_ip.py', 'flag 203.0.113.66'],
          success: `**203.0.113.66**, con 15 richieste: lo stesso risultato della catena \`cut | sort | uniq -c\`. Ma in Python puoi aggiungere tutto quello che la catena non sa fare: confrontare due registri, ricordare cosa hai già visto, scrivere un rapporto. Ed è lo stesso script per un registro di 20 righe o di 20 milioni.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Cosa restituisce `"203.0.113.66 - - GET".split()[0]`?',
          options: ['"203.0.113.66"', '"GET"', '"-"', 'Un errore'],
          correct: 0,
          explain: `\`split()\` dà la lista delle parole; \`[0]\` è la prima, perché le liste si contano da zero.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Nello script di Juno il registro del portale si apre con `with open(...) as f:`. Che vantaggio dà?',
          options: ['Il file si chiude da solo, anche con errori', 'Per leggerlo più velocemente', 'Per poterlo modificare', 'Perché open da solo non esiste'],
          correct: 0,
          explain: `\`with\` garantisce che il file venga chiuso in ogni caso, anche se lo script si ferma per un errore.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Juno passa a `Counter` gli IP del registro del portale. Cosa ottiene?',
          options: ['A contare quante volte compare ogni valore', 'A numerare le righe del file', 'A cronometrare lo script', 'A contare i file di una cartella'],
          correct: 0,
          explain: `È l'equivalente Python di \`sort | uniq -c | sort -rn\`.`,
        },
      ],
      recap: [
        ['python3 -c / python3 file.py', 'una riga al volo / uno script'],
        ['with open(...) as f', 'apre un file e lo richiude da solo'],
        ['split()[0]', 'spezza sugli spazi, prende la prima parola'],
        ['rientro', '4 spazi: dicono cosa sta dentro un blocco'],
        ['Counter().most_common(1)', 'il valore più frequente'],
      ],
    },

    // ------------------------------------------------------------------ H4.5
    {
      id: 'chH4-m5',
      title: 'L\'attrezzo che regaliamo',
      tagline: 'Uno script che controlla i difetti di fabbrica del portale MedNet e scrive il suo rapporto: la Ghostline lo dà alle cliniche.',
      xp: 300,
      steps: [
        {
          kind: 'lesson',
          title: 'Ognuno il suo',
          body: `@vex: Noi non andremo a controllare i portali delle cliniche: non sono nostri. Ma possiamo fare una cosa più forte: dare a ogni clinica uno strumento per controllare **il proprio**. Un regalo, gratis, con istruzioni semplici.

@sato: È la strada più pulita che esista. Ognuno controlla il suo sistema, nessuno tocca quello degli altri, e MedNet non può fermare cento cliniche che scoprono la stessa cosa nello stesso giorno.

@juno: E lo scriviamo noi, adesso. Tre controlli, quelli dei difetti di fabbrica che abbiamo dimostrato:
1. la porta di assistenza 2323 è aperta?
2. la cartella \`/export/\` risponde a chiunque?
3. il sito annuncia la versione nelle intestazioni?

Ogni controllo che trova un problema scrive una riga in un file di rapporto, con \`>>\`.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'controlla-mednet.sh',
          body: `Scrivi lo script con \`nano controlla-mednet.sh\`. Una versione possibile:

\`\`\`
#!/bin/bash
# controlla-mednet.sh: i difetti di fabbrica del portale MedNet
# uso: ./controlla-mednet.sh INDIRIZZO_DEL_PROPRIO_PORTALE
R=laboratorio/controllo.txt
echo "Controllo di $1" > $R
nc -zv $1 2323 && echo "ALTO: assistenza MedNet aperta sulla porta 2323" >> $R
curl -I http://$1/export/ | grep -q 200 && echo "ALTO: cartella /export/ pubblica" >> $R
curl -I http://$1/ | grep -q MedNet && echo "BASSO: il sito annuncia la versione" >> $R
cat $R
\`\`\`

(\`grep -q\` non stampa niente: dice solo, con il codice di uscita, se ha trovato il testo.) Salva, rendilo eseguibile e lancialo sul portale di laboratorio:

\`\`\`
chmod +x controlla-mednet.sh
./controlla-mednet.sh portale.lab
\`\`\``,
          objective: 'Scrivi controlla-mednet.sh e lancialo su portale.lab: il rapporto deve segnalare la porta 2323.',
          hints: ['Lo script deve usare $1 e scrivere in laboratorio/controllo.txt con >>', 'Dopo il lancio, laboratorio/controllo.txt deve contenere 2323'],
          check: (ev, sh) => scriptRan(/\$1/)(ev, sh) && fileHas(sh, 'laboratorio/controllo.txt', /2323/),
          solve: [
            '@nano controlla-mednet.sh|#!/bin/bash\n# controlla-mednet.sh: i difetti di fabbrica del portale MedNet\nR=laboratorio/controllo.txt\necho "Controllo di $1" > $R\nnc -zv $1 2323 && echo "ALTO: assistenza MedNet aperta sulla porta 2323" >> $R\ncurl -I http://$1/export/ | grep -q 200 && echo "ALTO: cartella /export/ pubblica" >> $R\ncurl -I http://$1/ | grep -q MedNet && echo "BASSO: il sito annuncia la versione" >> $R\ncat $R\n',
            'chmod +x controlla-mednet.sh',
            './controlla-mednet.sh portale.lab',
          ],
          success: `Il rapporto ha tre righe: assistenza aperta, cartella pubblica, versione annunciata. Lo stesso script, lanciato da una clinica sul proprio portale, le dice in dieci secondi se è esposta come quella di Kabuki.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'La prova del contrario',
          body: `Uno strumento che segnala sempre tutto non serve a niente: deve stare zitto quando va tutto bene. Provalo sull'archivio della Ghostline, che non è un portale MedNet:

\`\`\`
./controlla-mednet.sh nas.lab
\`\`\`

Quante righe di **problema** (ALTO o BASSO) scrive nel rapporto? Invia il numero.`,
          objective: 'Lancia lo script su nas.lab e conta le righe di problema.',
          hints: ['./controlla-mednet.sh nas.lab', 'Nessun problema: flag 0'],
          answer: ['0', 'zero', 'nessuna'],
          solve: ['./controlla-mednet.sh nas.lab', 'flag 0'],
          success: `**Zero**: solo la riga "Controllo di nas.lab". Uno strumento affidabile segnala quando c'è un problema e tace quando non c'è. Un falso allarme in una clinica vuol dire panico e fiducia persa; per questo si prova sempre anche il caso "tutto a posto".`,
        },
        {
          kind: 'lesson',
          title: 'Cento cliniche',
          body: `Una settimana dopo. Lo script della Ghostline, con le istruzioni in italiano e in inglese, è su una pagina pubblica, insieme al rapporto di laboratorio.

Le cliniche lo lanciano sui **loro** portali. Una dopo l'altra, scrivono a MedNet: "il vostro portale ha la porta di assistenza aperta e le prenotazioni esportate in pubblico, come quello di Little Europe". Centoventi lettere in tre giorni.

@juno: Non possono dire a tutte che "non hanno seguito le procedure".

@vex: No. E infatti hanno cambiato tattica.

Sullo schermo, una lettera nuova. Non più una diffida: una **citazione in giudizio**. MedNet accusa la Ghostline di "accesso abusivo ai propri sistemi" e di "diffamazione".

@sato: Bene. Era quello che speravo.

@juno: Speravi in una causa?!

@sato: Speravo che ci portassero davanti a un giudice. Lì vince chi ha le prove migliori, non chi ha più avvocati. E le nostre reggono, se le abbiamo raccolte nel modo giusto. Da domani imparate come si costruisce una prova che nessun avvocato può smontare.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Perché la Ghostline dà lo script alle cliniche invece di controllare lei i loro portali?',
          options: ['Ognuno controlla il proprio sistema: è legale', 'Perché non ha tempo per farlo', 'Perché lo script non funziona da fuori', 'Perché le cliniche pagano lo script'],
          correct: 0,
          explain: `Ogni clinica controlla ciò che è suo. Nessuno tocca i sistemi altrui, e cento verifiche indipendenti valgono più di una sola.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Cosa fa `grep -q TESTO`?',
          options: ['Non stampa niente: dice solo se ha trovato', 'Cerca senza distinguere maiuscole', 'Conta quante volte compare', 'Mostra le righe intorno'],
          correct: 0,
          explain: `\`-q\` (*quiet*): il risultato è solo il codice di uscita, perfetto con \`&&\` e \`if\`.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Perché si prova uno strumento anche su un sistema che non ha il problema?',
          options: ['Per essere sicuri che non dia falsi allarmi', 'Per vedere se è più veloce', 'Per consumare meno memoria', 'Non serve: basta che trovi i problemi'],
          correct: 0,
          explain: `Uno strumento affidabile segnala quando c'è un problema e tace quando non c'è. I falsi allarmi bruciano la fiducia.`,
        },
      ],
      recap: [
        ['strumento da regalare', 'ognuno controlla il proprio sistema'],
        ['grep -q', 'cerca in silenzio: conta solo il codice di uscita'],
        ['>> in uno script', 'ogni problema trovato aggiunge una riga al rapporto'],
        ['falso allarme', 'si prova sempre anche il caso "tutto a posto"'],
      ],
    },
  ],
};
