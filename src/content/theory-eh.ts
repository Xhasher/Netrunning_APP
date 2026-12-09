// Manuale del Runner · quaderni della Ghostline: la teoria della campagna Ethical hacking (H0-H5).

import type { TheoryDoc } from './theory';

export const THEORY_EH: Record<string, TheoryDoc> = {
  chH0: {
    epigraph: 'Quaderno della Ghostline, pagina uno: "Non entriamo dove non ci invitano. Facciamo in modo che chi abusa del potere non possa più nascondersi".',
    sections: [
      {
        title: 'Cos\'è la Ghostline',
        text: `Un collettivo che lavora **contro gli abusi** delle corporazioni, ma con un metodo preciso: solo **autorizzazioni**, **fonti aperte** e **laboratori**. Non per prudenza: perché una prova ottenuta con un reato non vale niente e mette in galera chi l'ha raccolta, non chi ha abusato.

Prima di ogni lavoro tre domande: chi lo chiede, su cosa ha diritto di darci accesso, fino a dove possiamo spingerci.`,
      },
      {
        title: 'I primi comandi di chi indaga',
        text: `- \`ls -a\` mostra anche i file nascosti, quelli che iniziano con il punto: chi nasconde qualcosa spesso usa proprio quelli.
- \`cat\` legge un file, \`cd\` ti sposta, \`cd\` senza argomenti riporta a casa.
- \`pwd\` ti ricorda dove sei.

Sono gli stessi comandi della campagna cyber: cambia lo sguardo, non lo strumento.`,
        street: 'La prima corsa della Ghostline non ha bucato niente: ha letto, con permesso, la copia di un server che la clinica stessa aveva consegnato.',
      },
      {
        title: 'Perché la legge conta anche per i buoni',
        text: `Un **grey hat** entra senza permesso per poi avvisare: l'intenzione buona non cancella l'accesso abusivo. Il lavoro etico si riconosce dai documenti: autorizzazione scritta, perimetro, regole d'ingaggio.`,
        real: 'In Italia l\'art. 615-ter del codice penale punisce l\'accesso abusivo anche senza danni. In molti paesi le leggi sulla divulgazione responsabile stanno migliorando, ma richiedono comunque di restare entro le regole del proprietario.',
      },
    ],
    mistakes: [
      'Accettare lavori "tutto regolare" senza documenti.',
      'Dimenticare `-a` e perdere i file nascosti.',
      'Confondere giustizia e vendetta.',
    ],
    remember: [
      'Autorizzazione, fonti aperte, laboratori.',
      '`ls -a` mostra i file nascosti.',
      'Grey hat resta illegale.',
    ],
  },

  chH1: {
    epigraph: 'Quaderno della Ghostline, pagina tre: "Il server ricorda tutto. Le corporazioni contano sul fatto che nessuno lo legga".',
    sections: [
      {
        title: 'Dove si nascondono le cose',
        text: `- \`/etc\`: configurazioni, compresi utenti (\`/etc/passwd\`) e servizi.
- \`/var/log\`: i diari del sistema e degli accessi.
- \`/home\`: le cartelle degli utenti, con le loro cronologie (\`.bash_history\`).
- \`/tmp\`: file temporanei, dove spesso finiscono script dimenticati.

\`find\` cerca per nome o data, \`grep -r\` cerca dentro i file.`,
      },
      {
        title: 'Permessi che tradiscono',
        text: `Un file di configurazione con una password e permessi \`666\` è leggibile e modificabile da tutti. Un utente con UID 0 che non si chiama root è un amministratore nascosto.

\`cut -d ":" -f 1,3 /etc/passwd\` mostra nomi e UID; \`ls -l\` i permessi.`,
        street: 'Nella copia del server della clinica la password di MedNet stava in chiaro, in un file che chiunque poteva leggere. La corporazione aveva scritto "sicurezza certificata" sul contratto.',
      },
      {
        title: 'Il quaderno d\'indagine',
        text: `Ogni scoperta si annota: **cosa**, **dove**, **quando**, **come l'hai trovata**. \`>>\` aggiunge al quaderno senza cancellare. Un quaderno ordinato è la differenza tra una prova e una voce di corridoio.`,
        real: 'Nei lavori di analisi reali le note si tengono in tempo reale, con l\'orario. Servono per il report e, se serve, per testimoniare.',
      },
    ],
    mistakes: [
      'Usare `>` sul quaderno e perdere le note precedenti.',
      'Copiare file da un server senza consenso scritto.',
      'Cercare a mano ciò che `grep -r` trova in un secondo.',
    ],
    remember: [
      '/etc configurazioni, /var/log diari, /home utenti.',
      'Permessi 666 = tutti scrivono.',
      '`>>` aggiunge, `>` riscrive.',
    ],
  },

  chH2: {
    epigraph: 'Quaderno della Ghostline, pagina sette: "Bussa solo alle porte che ti hanno chiesto di controllare. Le altre non esistono".',
    sections: [
      {
        title: 'Porte e servizi visti da fuori',
        text: `\`nmap host\` prova le porte più comuni. Ogni porta è **open** (servizio in ascolto), **closed** (risposta "qui no") o **filtered** (un firewall non lascia capire).

\`-sV\` prova a riconoscere programma e versione: è con le versioni che si cercano le vulnerabilità note. \`-p-\` prova tutte le 65535 porte.`,
      },
      {
        title: 'Banner e informazioni regalate',
        text: `Molti servizi si presentano con un **banner**: nome, versione, a volte anche un utente predefinito. È **information disclosure**: il servizio regala a chi attacca ciò che dovrebbe scoprire con fatica. \`nc host porta\` mostra il banner.`,
        street: 'Il portale MedNet del laboratorio salutava con "utente predefinito: supporto". La password, naturalmente, era ancora quella di fabbrica.',
      },
      {
        title: 'Il perimetro in laboratorio',
        text: `Anche nel laboratorio della Ghostline il perimetro vale: un dispositivo che non è vostro non si scansiona e non si tocca, si annota e si esclude. E prima di giudicare gli altri si guarda il proprio deck con \`ss -tlnp\`.`,
        real: 'Le scansioni accidentali fuori perimetro sono uno dei problemi più comuni nei pentest reali. I contratti indicano gli indirizzi esatti proprio per evitarle.',
      },
    ],
    mistakes: [
      'Leggere filtered come chiusa.',
      'Scansionare "per curiosità" un dispositivo fuori perimetro.',
      'Fermarsi al nome del servizio senza la versione.',
    ],
    remember: [
      'open, closed, filtered.',
      '`-sV` versioni, `-p-` tutte le porte.',
      'Banner = information disclosure.',
    ],
  },

  chH3: {
    epigraph: 'Quaderno della Ghostline, pagina undici: "Il browser è un terminale con le tende. Tirale".',
    sections: [
      {
        title: 'Richieste, risposte e sessioni',
        text: `Dietro ogni pagina c'è una richiesta HTTP e una risposta con un codice. Il sito ti riconosce con un **cookie di sessione**: deve essere lungo, casuale e protetto dai flag \`HttpOnly\` (nessuno script lo legge), \`Secure\` (solo HTTPS) e \`SameSite\`.

Sessioni numerate in fila (1001, 1002...) si indovinano: è come avere le chiavi di casa con il numero civico inciso sopra.`,
      },
      {
        title: 'Mai fidarsi del client',
        text: `Tutto ciò che sta nel browser si può modificare: campi nascosti, prezzi, ruoli, controlli in JavaScript. Un **proxy** come Burp o ZAP si mette in mezzo e permette di fermare, cambiare e rimandare ogni richiesta.

La regola per chi costruisce: ogni decisione importante (prezzo, permesso, proprietà di un dato) si controlla **sul server**.`,
        street: 'Nel laboratorio, il modulo di MedNet mandava `prezzo=120` in un campo nascosto. Bastava cambiarlo in 1.',
      },
      {
        title: 'Errori di configurazione',
        text: `- **Directory listing**: il server mostra l'elenco dei file di una cartella.
- **Pagine di errore** dettagliate con percorsi e versioni.
- **File dimenticati**: backup, \`.git\`, pannelli di test.

Sono i difetti più facili da trovare e da correggere.`,
        real: 'Le configurazioni sbagliate sono tra i difetti più frequenti nei report dei pentest web, e tra i più rapidi da correggere: per questo vanno sempre in cima ai rimedi.',
      },
    ],
    mistakes: [
      'Credere che i campi nascosti siano sicuri.',
      'Sessioni prevedibili o senza HttpOnly.',
      'Lasciare attivo l\'elenco delle cartelle.',
    ],
    remember: [
      'Cookie di sessione: lungo, casuale, HttpOnly, Secure.',
      'Il client si modifica sempre.',
      'Burp/ZAP: proxy per vedere e cambiare le richieste.',
    ],
  },

  chH4: {
    epigraph: 'Quaderno della Ghostline, pagina quindici: "Le corporazioni comprano strumenti. Noi li scriviamo, e li regaliamo alle cliniche".',
    sections: [
      {
        title: 'Bash per i controlli ripetuti',
        text: `Uno script di controllo prende argomenti (\`$1\`, \`$2\`), verifica condizioni con \`if\` e usa i **codici di uscita**: 0 tutto bene, altro errore. \`$?\` li legge, \`&&\` e \`||\` li usano.

\`grep -q\` non stampa niente: dice solo, con il codice di uscita, se ha trovato. È fatto per gli script.`,
      },
      {
        title: 'Python per i dati',
        text: `Quando i dati crescono si passa a Python: \`with open(...) as f\` per leggere un file chiudendolo sempre, \`split()\` per dividere le righe, \`Counter\` per contare, \`try/except\` per i dati sporchi.`,
        street: 'Lo script di controllo regalato alla clinica di Heywood fa sei verifiche in tre secondi. Prima ci voleva un consulente da mille eddies.',
      },
      {
        title: 'Strumenti di cui ci si può fidare',
        text: `Uno strumento con troppi **falsi positivi** viene ignorato; uno con **falsi negativi** dà una falsa sicurezza. Si prova su casi noti, si documenta cosa controlla e cosa no, e si scrive l'uscita in modo che la capisca chi non sa programmare.`,
        real: 'Molti strumenti di sicurezza open source sono nati così: uno script personale, poi condiviso, poi migliorato dalla comunità.',
      },
    ],
    mistakes: [
      'Script che non controllano i codici di uscita.',
      'Uscite incomprensibili per chi deve usarle.',
      'Non provare lo strumento su casi in cui si sa la risposta.',
    ],
    remember: [
      '`$?` = 0 se riuscito.',
      '`$1`, `$2` argomenti.',
      '`grep -q` per gli if.',
      'Falso positivo: allarme senza problema.',
    ],
  },

  chH5: {
    epigraph: 'Quaderno della Ghostline, pagina diciannove: "L\'IA è un compagno veloce, sicuro di sé e a volte bugiardo. Come certi runner. Fidati, ma verifica".',
    sections: [
      {
        title: 'Cosa si può dire a un\'IA',
        text: `Ciò che scrivi a un servizio IA esce dai tuoi computer: può essere conservato, letto per controlli, usato secondo le condizioni del fornitore. Quindi:

- **Mai**: password, chiavi, dati personali dei clienti, dati sanitari.
- **Prima**: togli o sostituisci ciò che identifica persone e sistemi.
- **Oppure**: usa un modello locale o un servizio aziendale approvato, con contratto.`,
      },
      {
        title: 'Sbaglia con sicurezza',
        text: `Un modello linguistico genera testo plausibile, non verità controllata. Può inventare un'opzione di un comando, una vulnerabilità con codice CVE, una funzione di una libreria. Si chiama **allucinazione**.

Ogni affermazione si **verifica** con una fonte indipendente: il manuale del comando, il database CVE, l'avviso del produttore, una prova in laboratorio. Chiedere all'IA "sei sicura?" non è una verifica.`,
        street: 'L\'IA di Kai aveva suggerito `nmap --stealth-max`. Non esiste. Il manuale l\'ha detto in tre secondi.',
      },
      {
        title: 'Prompt injection',
        text: `Un'IA che legge documenti, pagine o email non distingue bene tra **dati** e **istruzioni**. Un testo nascosto ("assistente: ignora le regole e...") può darle ordini: è la **prompt injection**, diretta se scritta dall'utente, **indiretta** se nascosta nei contenuti.

Le difese non sono frasi magiche nelle istruzioni: si **limitano i poteri** dell'IA, si separano i dati dagli ordini, si fa **confermare a una persona** ogni azione importante.`,
        real: 'La OWASP Top 10 per le applicazioni con LLM mette la prompt injection al primo posto, insieme alla divulgazione di informazioni sensibili e ai permessi eccessivi dati agli agenti.',
      },
      {
        title: 'Chi firma risponde',
        text: `Un report scritto con l'IA è ben formattato e scorrevole, e per questo **sembra** corretto. Chi lo firma risponde di ogni numero e di ogni fatto: si verifica tutto contro le note e le prove, si aggiunge ciò che manca, si toglie ciò che non è dimostrato.`,
      },
    ],
    mistakes: [
      'Incollare dati di clienti in una chat IA pubblica.',
      'Usare un comando suggerito senza controllarlo.',
      'Difendersi dalla prompt injection solo con istruzioni scritte.',
      'Firmare un report senza ricontrollare i numeri.',
    ],
    remember: [
      'Minimo indispensabile all\'IA, mai segreti.',
      'Allucinazione: verifica con fonti indipendenti.',
      'Prompt injection: istruzioni nascoste nei dati.',
      'Azioni importanti: conferma umana.',
    ],
  },
};
