// Briefing del capitolo 11 · Privilegi e hardening.
import type { Brief } from '../../game/types';

export const BRIEFS_11: Record<string, Brief> = {
  'ch11-m1|Dare un nome agli errori': {
    why: `Dopo un accesso, un attaccante cerca di diventare amministratore. Lo fa quasi sempre sfruttando configurazioni sbagliate, non falle sofisticate. Riconoscere questi errori nei sistemi dei clienti è la parte più utile di un audit: sono facili da correggere e chiudono strade intere.`,
    look: `Per ogni punto chiediti: questo programma, avviato come amministratore, può aprire altri programmi o una shell? Se sì, concederlo equivale quasi a concedere tutto.`,
    red: [
      'Regole sudo che concedono editor, interpreti o programmi di ricerca interi invece di un singolo comando preciso.',
    ],
  },
  'ch11-m2|Entra nel laboratorio': {
    why: `Un audit dei privilegi si fa dal punto di vista di un utente normale: cosa potrebbe fare chi ha rubato quell'account? Il laboratorio è fatto apposta per esercitarsi senza toccare sistemi di altri.`,
    look: `Dopo l'accesso il prompt cambia nome della macchina. Leggi il file di benvenuto: dice cosa puoi fare e cosa no in questo laboratorio.`,
  },
  'ch11-m2|Le regole di sudo': {
    why: `\`sudo -l\` è il primo comando di ogni audit dei privilegi: dice cosa l'utente può avviare come amministratore. Molti programmi innocui hanno opzioni che eseguono altri comandi; se quelle opzioni girano come root, l'utente diventa root.`,
    look: `Ogni regola ha la forma \`(utente) [NOPASSWD:] percorso\`. Guarda quale programma è concesso senza password e chiediti se ha un'opzione per eseguire comandi. Ti serve il suo nome.`,
    red: [
      'Regole `NOPASSWD` su programmi diversi da script specifici e controllati.',
      'Programmi come vim, less, awk, python, tar o simili concessi con sudo.',
      'Regole `(ALL) ALL` per utenti che non sono amministratori.',
    ],
  },
  'ch11-m2|Caccia ai SUID': {
    why: `Un file con il bit SUID gira con i permessi del suo proprietario, chiunque lo avvii. Quelli di sistema sono controllati da anni; uno installato a mano, di proprietà di root, è un rischio: se ha un difetto qualsiasi, chiunque può usarlo per diventare amministratore.`,
    look: `Separa i percorsi standard in \`/usr/bin\` e \`/bin\` (passwd, sudo, su, mount, ping) da quelli in cartelle come \`/usr/local\`, \`/opt\` o \`/home\`. Ti serve il percorso completo di quello fuori posto.`,
    red: [
      'File SUID in `/usr/local`, `/opt`, `/tmp` o nelle home.',
      'Copie di shell (`bash`, `sh`) con il bit SUID: backdoor classica.',
    ],
  },
  'ch11-m2|Credenziali nei file': {
    why: `Le applicazioni hanno bisogno di password per collegarsi al database, e spesso qualcuno le scrive in chiaro in un file leggibile da tutti. Per un attaccante è la scorciatoia migliore: nessun attacco, basta leggere. E quella password spesso funziona anche altrove.`,
    look: `Apri il file e cerca chiavi come \`password=\`, \`pass\`, \`secret\`. Guarda anche i permessi del file con \`ls -l\`: chi può leggerlo?`,
    red: [
      'File di configurazione con password leggibili da tutti (`rw-r--r--`).',
      'Password nei file `.env`, `.ini`, `config.php`, script di backup.',
    ],
  },
  'ch11-m3|Cosa ascolta il server?': {
    why: `Ogni servizio in ascolto è una porta che qualcuno può provare ad aprire. Il primo passo dell'hardening è spegnere tutto quello che non serve, e soprattutto i servizi vecchi che trasmettono tutto in chiaro, comprese le password.`,
    look: `Ogni riga ha l'indirizzo e la porta in ascolto e, tra virgolette, il nome del processo. Cerca un servizio di accesso remoto antico, che ha un sostituto cifrato già presente sul server.`,
    red: [
      'Servizi in chiaro (accesso remoto, trasferimento file) in ascolto su tutte le interfacce.',
      'Database in ascolto su `0.0.0.0` invece che solo su `127.0.0.1`.',
    ],
  },
  'ch11-m3|Aggiornamenti': {
    why: `Gran parte degli attacchi riusciti sfrutta vulnerabilità per cui esiste già la correzione. Gli aggiornamenti di sicurezza vanno installati per primi, soprattutto se riguardano servizi esposti o strumenti che danno privilegi.`,
    look: `Ogni riga ha nome del pacchetto e canale. Conta solo quelle con \`-security\` nel canale e guarda quali componenti sono.`,
    red: [
      'Aggiornamenti di sicurezza in sospeso per il kernel, SSH o sudo.',
    ],
  },
  'ch11-m3|Una configurazione SSH robusta': {
    why: `SSH è spesso l'unico servizio esposto di un server, quindi è il primo bersaglio dei tentativi a raffica. Vietare l'accesso diretto all'amministratore e le password, lasciando solo le chiavi, rende inutili quasi tutti quegli attacchi.`,
    look: `Nel file trova le due righe, togli l'eventuale \`#\` all'inizio e imposta il valore che vieta. Salva e rileggi il file per controllare che il cambiamento ci sia.`,
  },
  'ch11-m4|Il riuso': {
    why: `Una password riusata trasforma un piccolo incidente in uno grande: chi la trova in un file la prova ovunque. È così che un attaccante passa da un'applicazione all'altra e da un server all'altro, il movimento laterale.`,
    look: `grep stampa il nome del file davanti a ogni riga trovata. Ignora quello che conosci già e copia il percorso dell'altro.`,
    red: [
      'La stessa password in più file di configurazione o per più utenti diversi.',
    ],
  },
};
