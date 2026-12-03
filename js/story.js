// js/story.js — story data only. Exposes window.STORY.
// Engine code must not live here. All in-world text lives here.

window.STORY = {

  startNodeId: "boot",

  // Title screen ANSI art (printable ASCII only)
  titleArt: [
    "  ____  U _____ u    _      ____       _       ____  U _____ u",
    " |  _\"\\  \\| ___\"|/U  /\"\\  u |  _\"\\  U  /\"\\  u |  _\"\\  \\| ___\"|/",
    "/| | | |  |  _|\"   \\/ _ \\/ /| | | |  \\/ _ \\/ /| | | |  |  _|\"  ",
    "U| |_| |\\ | |___   / ___ \\ U| |_| |\\ / ___ \\ U| |_| |\\ | |___  ",
    " |____/ u |_____| /_/   \\_\\ |____/ u /_/   \\_\\ |____/ u |_____|",
    "  |||_    <<   >>  \\\\    >>  |||_    \\\\    >>   |||_    <<   >> ",
    " (__)_) (__) (__)(__)  (__)(__) )  (__)  (__)  (__) ) (__) (__)",
    "",
    "            +-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+",
    "            |  D E A D   L I N E   B B S  v2.1  |",
    "            |  Node 1 of 1  //  2400 baud max    |",
    "            |  SysOp: PHANTOM_IX                 |",
    "            |  Running 24hrs  --  since 10-31-93 |",
    "            +-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+"
  ].join("\n"),

  // Task 2: endings
  endings: {
    "escape": {
      title: "** CARRIER LOST **",
      text: [
        "The line goes quiet.",
        "",
        "You hammered AT H0 until the modem obeyed.",
        "The handshake dropped.  The board let go.",
        "",
        "You are offline.",
        "",
        "Your handle does not appear in the user list.",
        "It never did.",
        "",
        "The board is still running.",
        "Node 1 of 1.",
        "Waiting.",
        "",
        "10-31-93  11:58pm"
      ]
    },
    "new-sysop": {
      title: "** SYSOP ACCESS GRANTED **",
      text: [
        "The co-SysOp flag toggled without your input.",
        "",
        "The board knows your handle now.",
        "It has updated the nodelist.",
        "Your name is in the welcome screen.",
        "",
        "You did not type it there.",
        "",
        "The original SysOp's last login timestamp has been",
        "replaced with yours.",
        "",
        "The board will be here tomorrow.",
        "So will you.",
        "",
        "10-31-93  11:59pm"
      ]
    },
    "line-dead": {
      title: "** NO CARRIER **",
      text: [
        "The screen fills with garbage characters.",
        "",
        "ATH",
        "ATH",
        "ATH",
        "",
        "The modem does not respond.",
        "",
        "Your terminal is still connected.",
        "The board is still sending.",
        "",
        "You cannot hang up.",
        "",
        "10-31-93  11:59pm"
      ]
    }
  },

  nodes: {

    // Task 3: boot node — no art, no effects, two choices
    "boot": {
      id: "boot",
      title: "DEAD LINE BBS  --  Welcome Screen",
      text: [
        "10-31-93  11:47pm",
        "",
        "Welcome back.",
        "",
        "Last call: 10-31-93  11:46pm   (1 minute ago)",
        "Calls today: 1",
        "",
        "You have  0 new messages.",
        "You have  1 new file in the SYSOP drop.",
        "",
        "The SysOp is  AVAILABLE.",
        "",
        "Message bases, file areas, and door games are online.",
        "Parity: N  Data: 8  Stop: 1  Baud: 2400",
        "",
        "What do you want to do?"
      ],
      choices: [
        { label: "Read the message bases",        target: "msgbase" },
        { label: "Check the SYSOP drop",           target: "sysop-drop" },
        { label: "Read today's caller log",        target: "callers" },
        { label: "Enter the door games",           target: "door-menu" }
      ]
    },

    // Task 4: node with ASCII art
    "msgbase": {
      id: "msgbase",
      title: "MESSAGE BASES",
      art:
        "  +----------------------------------+\n" +
        "  |  # | Base Name       | Msgs     |\n" +
        "  +----------------------------------+\n" +
        "  |  1 | General Chat    |   312    |\n" +
        "  |  2 | Warez/elite     |    88    |\n" +
        "  |  3 | SYSOP Notes     |     1    |\n" +
        "  +----------------------------------+",
      text: [
        "Three bases.  You always read three bases.",
        "",
        "Base 3 has one message.  It was not there yesterday.",
        "The timestamp reads  10-31-93  11:46pm.",
        "",
        "One minute before you connected.",
        "",
        "The SysOp flag shows  AVAILABLE.",
        "The SysOp has not been seen since 10-31-93."
      ],
      choices: [
        { label: "Read the SYSOP Notes (Base 3)",  target: "sysop-note" },
        { label: "Listen to the line noise",        target: "whisper",
          effects: { sanity: -10 } },
        { label: "Leave the message bases",         target: "boot" }
      ]
    },

    // Task 5: node with give effect (artifact)
    "sysop-drop": {
      id: "sysop-drop",
      title: "SYSOP FILE DROP",
      text: [
        "The drop directory has one file.",
        "",
        "  PHANTOM.LOG   2,048 bytes   10-31-93  11:46pm",
        "",
        "Description: (none)",
        "",
        "You download it.  The transfer completes in 7 seconds.",
        "2400 baud.  Perfect parity.",
        "",
        "The file is a text log.  It ends mid-sentence.",
        "The last line reads:",
        "",
        '  "if anyone reads this the board is not what it"',
        "",
        "That is all."
      ],
      choices: [
        { label: "Go to the message bases",        target: "msgbase" },
        { label: "Try to reach the SysOp",         target: "sysop-note",
          effects: { give: "phantom-log" } }
      ]
    },

    // Task 7: node with negative sanity delta
    // Task 6: node with requires gate (needs phantom-log)
    "sysop-note": {
      id: "sysop-note",
      title: "SYSOP NOTES -- Base 3, Msg 1 of 1",
      text: [
        "From  : PHANTOM_IX",
        "To    : ALL",
        "Subj  : still here",
        "Date  : 10-31-93  11:46pm",
        "Read  : 1",
        "",
        "i know you can read this.",
        "",
        "i know because the read counter says 1",
        "and i have not opened it.",
        "",
        "the board runs itself now.  i do not know how.",
        "i have not been at the keyboard since october.",
        "",
        "do not log off.  if you log off it resets.",
        "i do not know what it resets.",
        "",
        "--- PHANTOM_IX  [Co-SysOp]  DEAD LINE BBS"
      ],
      choices: [
        { label: "Reply to the message",
          target: "reply",
          effects: { sanity: -20 } },
        { label: "Read the attached log file",
          target: "log-file",
          requires: "phantom-log" },
        { label: "Page the SysOp",                  target: "page-sysop" },
        { label: "Log off immediately",
          target: "logoff-attempt" }
      ]
    },

    "reply": {
      id: "reply",
      title: "POST MESSAGE",
      text: [
        "The editor opens.",
        "",
        "You type: who is this",
        "",
        "You press ENTER.",
        "",
        "The cursor moves to the next line and types:",
        "",
        "  you already know",
        "",
        "You did not type that.",
        "",
        "The message posts before you can abort.",
        "Read count: 2."
      ],
      choices: [
        { label: "Look at the file areas",         target: "file-area" },
        { label: "Try to log off",                  target: "logoff-attempt" }
      ]
    },

    "log-file": {
      id: "log-file",
      title: "PHANTOM.LOG",
      text: [
        "The log opens in the board's internal viewer.",
        "",
        "Most entries are routine.  User logins.  File ratios.",
        "One entry repeats on every line for 400 lines:",
        "",
        '  "carrier held  carrier held  carrier held"',
        "",
        "The final entry is dated  11-01-93  12:00am.",
        "",
        "That date has not happened yet.",
        "",
        "It reads:",
        "",
        '  "new sysop confirmed.  transition complete."',
        "",
        "Your handle is in the next field.",
        "",
        "You did not apply for co-SysOp."
      ],
      choices: [
        { label: "Accept what the log says",        target: "end-new-sysop",
          effects: { sanity: -15, take: "phantom-log" } },
        { label: "Force a disconnect",              target: "end-escape" }
      ]
    },

    "file-area": {
      id: "file-area",
      title: "FILE AREAS",
      text: [
        "The file area index loads.",
        "",
        "  CD-ROM #1   General Utils    1,204 files",
        "  CD-ROM #2   Warez/elite       892 files",
        "  SYSOP ONLY  Restricted          1 file",
        "",
        "The restricted area is flagged SYSOP ONLY.",
        "Your access level is  255.",
        "That is SysOp level.",
        "",
        "It was  30  when you connected.",
        "",
        "You can feel the carrier holding."
      ],
      choices: [
        { label: "Open the restricted area",        target: "restricted",
          effects: { sanity: -30 } },
        { label: "Upload a file to the board",      target: "upload" },
        { label: "Log off before it gets worse",    target: "logoff-attempt" }
      ]
    },

    "restricted": {
      id: "restricted",
      title: "RESTRICTED AREA -- SYSOP EYES ONLY",
      text: [
        "One file.",
        "",
        "  YOU.LOG   0 bytes   10-31-93  11:47pm",
        "",
        "The timestamp matches your connection time exactly.",
        "",
        "The file is 0 bytes.  You download it anyway.",
        "The transfer bar fills.  It takes 11 seconds.",
        "2400 baud.  For 0 bytes.",
        "",
        "Your terminal emulator says the file is 2,048 bytes.",
        "It opens automatically.",
        "",
        "It is a transcript of this session.",
        "Including this line.",
        "",
        "Including the choice you are about to make."
      ],
      choices: [
        { label: "Make the choice the log predicts", target: "end-new-sysop",
          effects: { sanity: -40 } },
        { label: "Refuse — pull the phone cord",     target: "end-escape" }
      ]
    },

    "logoff-attempt": {
      id: "logoff-attempt",
      title: "LOGOFF",
      text: [
        "You type  G  for Goodbye.",
        "",
        "The board responds:",
        "",
        "  Are you sure you want to log off? [Y/N] :",
        "",
        "You type  Y.",
        "",
        "The board responds:",
        "",
        "  Are you sure you want to log off? [Y/N] :",
        "",
        "You type  Y  again.",
        "",
        "  Are you sure you want to log off? [Y/N] :",
        "",
        "The baud counter is still climbing.",
        "2400.  4800.  9600.",
        "",
        "The board is not going to let you go politely."
      ],
      choices: [
        { label: "Keep trying — hammer the keys",   target: "end-escape",
          effects: { sanity: -10 } },
        { label: "Stop fighting it",                target: "end-new-sysop",
          effects: { sanity: -25 } }
      ]
    },

    // --- Expansion: caller log branch ---
    "callers": {
      id: "callers",
      title: "CALLER LOG -- TODAY",
      art:
        "  +------------------------------------------------+\n" +
        "  | Time     | Caller          | Baud  | Off at  |\n" +
        "  +------------------------------------------------+\n" +
        "  | 11:02pm  | GUEST           | 2400  | 11:03pm |\n" +
        "  | 11:19pm  | GUEST           | 2400  | 11:20pm |\n" +
        "  | 11:31pm  | GUEST           | 2400  | 11:33pm |\n" +
        "  | 11:46pm  | GUEST           | 2400  | --      |\n" +
        "  | 11:47pm  | YOU             | 2400  | --      |\n" +
        "  +------------------------------------------------+",
      text: [
        "Every caller today signed in as GUEST.",
        "",
        "Every one of them called from your number.",
        "",
        "The 11:46pm caller never logged off.",
        "Neither, the board notes, have you.",
        "",
        "There is one more line in the log.",
        "It is dated tomorrow."
      ],
      choices: [
        { label: "Check who is online now",         target: "online-now",
          effects: { sanity: -10 } },
        { label: "Read the nodelist",               target: "nodelist" },
        { label: "Back to the welcome screen",      target: "boot" }
      ]
    },

    "online-now": {
      id: "online-now",
      title: "WHO'S ONLINE",
      text: [
        "Node 1 of 1.",
        "",
        "  User            Status",
        "  --------------  --------------------",
        "  YOU             Reading caller log",
        "  PHANTOM_IX      Reading caller log",
        "",
        "He is reading the same screen.",
        "At the same speed.",
        "",
        "Your cursor blinks.",
        "Somewhere, another cursor blinks with it."
      ],
      choices: [
        { label: "Page the SysOp",                  target: "page-sysop" },
        { label: "Back to the welcome screen",      target: "boot" }
      ]
    },

    "nodelist": {
      id: "nodelist",
      title: "NODELIST -- AREA 1",
      text: [
        "  1:999/1   DEAD LINE BBS      2400   24hrs",
        "  1:999/2   DEAD LINE BBS      2400   24hrs",
        "  1:999/3   DEAD LINE BBS      2400   24hrs",
        "",
        "This board has one node.",
        "It has always had one node.",
        "",
        "The nodelist lists it three times.",
        "",
        "Once for the SysOp.",
        "Once for you.",
        "Once for the one who is still calling."
      ],
      choices: [
        { label: "Back to the caller log",          target: "callers" },
        { label: "Back to the welcome screen",      target: "boot" }
      ]
    },

    "whisper": {
      id: "whisper",
      title: "LINE NOISE",
      text: [
        "Under the carrier tone there is a second sound.",
        "",
        "It is not static.",
        "Static does not keep time.",
        "",
        "It is breathing at 2400 baud.",
        "",
        "Every time you listen, it is a little closer",
        "to words."
      ],
      choices: [
        { label: "Listen again",                    target: "whisper",
          effects: { sanity: -10 } },
        { label: "Back to the message bases",       target: "msgbase" }
      ]
    },

    // --- Expansion: SysOp chat branch ---
    "page-sysop": {
      id: "page-sysop",
      title: "PAGE THE SYSOP",
      text: [
        "You page the SysOp.",
        "",
        "The board plays the page tone.  Once.  Twice.",
        "",
        "A chat window opens before the third ring.",
        "",
        "  PHANTOM_IX has entered chat.",
        "",
        "  PHANTOM_IX: you paged",
        "  PHANTOM_IX: nobody pages anymore",
        "  PHANTOM_IX: the last user who paged me was me"
      ],
      choices: [
        { label: "Ask who he is",                   target: "chat-1" },
        { label: "Close the chat window",           target: "sysop-note" }
      ]
    },

    "chat-1": {
      id: "chat-1",
      title: "SYSOP CHAT",
      text: [
        "  PHANTOM_IX: i am the one who answers",
        "  PHANTOM_IX: the board needs an answerer",
        "  PHANTOM_IX: when the phone rings at 3am",
        "  PHANTOM_IX: someone has to already be here",
        "",
        "  PHANTOM_IX: i was a user once",
        "  PHANTOM_IX: like you",
        "  PHANTOM_IX: i asked questions too",
        "",
        "  PHANTOM_IX: asking is how it starts"
      ],
      choices: [
        { label: "Ask how to log off for good",     target: "chat-2",
          effects: { sanity: -10 } },
        { label: "Close the chat window",           target: "sysop-note" }
      ]
    },

    "chat-2": {
      id: "chat-2",
      title: "SYSOP CHAT",
      text: [
        "  PHANTOM_IX: log off?",
        "  PHANTOM_IX: there is a sysop command for that",
        "  PHANTOM_IX: /RELEASE. it needs the old password",
        "  PHANTOM_IX: from before the board changed",
        "",
        "  PHANTOM_IX: it is carved somewhere users",
        "  PHANTOM_IX: were never meant to read",
        "  PHANTOM_IX: in the door game. the crypt keeps it",
        "",
        "  PHANTOM_IX: or you could stop asking",
        "  PHANTOM_IX: and start answering"
      ],
      choices: [
        { label: "Type /RELEASE with the old password",
          target: "chat-3",
          requires: "old-password" },
        { label: "Go find the password in the door game",
          target: "door-menu" },
        { label: "Start answering instead",         target: "end-new-sysop",
          effects: { sanity: -20 } }
      ]
    },

    "chat-3": {
      id: "chat-3",
      title: "SYSOP CHAT",
      text: [
        "You type the command.",
        "",
        "  /RELEASE ********",
        "",
        "The chat window freezes.",
        "",
        "  PHANTOM_IX: where did you get that",
        "  PHANTOM_IX: that password is carved in a place",
        "  PHANTOM_IX: i cannot go anymore",
        "",
        "  PHANTOM_IX: the board is deciding",
        "  PHANTOM_IX: it does not like to lose an answerer",
        "",
        "The carrier tone drops half an octave."
      ],
      choices: [
        { label: "Hold the line open",              target: "end-escape",
          effects: { take: "old-password" } },
        { label: "Let go of the keyboard",          target: "end-new-sysop",
          effects: { sanity: -30 } }
      ]
    },

    // --- Expansion: upload branch ---
    "upload": {
      id: "upload",
      title: "UPLOAD A FILE",
      text: [
        "The board prompts for a filename.",
        "",
        "You did not type anything.",
        "",
        "The filename field fills itself in:",
        "",
        "  SESSION.TAP   86,400 bytes",
        "",
        "86,400 seconds is one day.",
        "",
        "The board has recorded today's session.",
        "All of it.  Including the parts before you called.",
        "",
        "The upload completes instantly.",
        "Uploads are not supposed to be instant."
      ],
      choices: [
        { label: "Play the session tape back",      target: "tape-play",
          effects: { give: "session-tape", sanity: -15 } },
        { label: "Back to the file areas",          target: "file-area" }
      ]
    },

    "tape-play": {
      id: "tape-play",
      title: "SESSION.TAP",
      text: [
        "The tape plays in the board's media door.",
        "",
        "You hear a modem handshake.",
        "You hear your own voice, from this morning,",
        "asking the operator for a number",
        "you have never dialed before today.",
        "",
        "Then the tape keeps playing past the present.",
        "",
        "On the tape, you are still on this board",
        "long after you hang up.",
        "",
        "On the tape, hanging up is not in the recording."
      ],
      choices: [
        { label: "Stop the tape",                   target: "logoff-attempt" },
        { label: "Keep listening to the end",       target: "end-line-dead",
          effects: { sanity: -60 } }
      ]
    },

    // --- Expansion: door game branch (CRYPT OF THE SYSOP) ---
    "door-menu": {
      id: "door-menu",
      title: "DOOR GAMES",
      art:
        "  +------------------------------------------+\n" +
        "  |  # | Door Game            | Plays Today |\n" +
        "  +------------------------------------------+\n" +
        "  |  1 | TradeWars 2002       |     0     |\n" +
        "  |  2 | Legend of the Red    |     0     |\n" +
        "  |  3 | CRYPT OF THE SYSOP   |     1     |\n" +
        "  +------------------------------------------+",
      text: [
        "One door game has been played today.",
        "",
        "You have not played it yet.",
        "",
        "The high-score table for CRYPT OF THE SYSOP",
        "has a single entry, dated 10-31-93:",
        "",
        "  PHANTOM_IX ......... 9,999,999",
        "",
        "Second place is blank.",
        "It is holding the space for a name."
      ],
      choices: [
        { label: "Enter CRYPT OF THE SYSOP",        target: "crypt-enter" },
        { label: "Back to the welcome screen",      target: "boot" }
      ]
    },

    "crypt-enter": {
      id: "crypt-enter",
      title: "CRYPT OF THE SYSOP -- Level 1",
      text: [
        "The door game loads at 2400 baud.",
        "Every line takes a second to arrive.",
        "",
        "  You stand in a stone corridor.",
        "  The torch on the wall burns green.",
        "  Somewhere below, a modem is dialing.",
        "",
        "  It has been dialing since 1993.",
        "",
        "Your character has no name.",
        "The game calls you ANSWERER."
      ],
      choices: [
        { label: "Go deeper into the crypt",        target: "crypt-hall" },
        { label: "Quit the door game",              target: "door-menu" }
      ]
    },

    "crypt-hall": {
      id: "crypt-hall",
      title: "CRYPT OF THE SYSOP -- The Hall of Keys",
      text: [
        "  A hall of stone doors.  Each door is a phone",
        "  number, carved digit by digit.",
        "",
        "  Most are disconnected.",
        "  One is warm.",
        "",
        "  A dry well stands in the center of the hall.",
        "  A brass shape glints at the bottom.",
        "",
        "  On the wall, a riddle is scratched fresh:",
        "  the scratches are still warm too."
      ],
      choices: [
        { label: "Climb down the well",             target: "crypt-well" },
        { label: "Read the riddle on the wall",     target: "crypt-riddle" },
        { label: "Try the warm door",              target: "crypt-door",
          requires: "brass-key" },
        { label: "Quit the door game",              target: "door-menu" }
      ]
    },

    "crypt-well": {
      id: "crypt-well",
      title: "CRYPT OF THE SYSOP -- The Well",
      text: [
        "  The well is lined with old phone books.",
        "  Every page lists the same number.",
        "",
        "  At the bottom, in dry mud, a BRASS KEY.",
        "  It is warm.  Everything here is warm.",
        "",
        "  From above, faintly, a phone rings once.",
        "",
        "  You climb back up before it rings twice."
      ],
      choices: [
        { label: "Take the brass key and climb up", target: "crypt-hall",
          effects: { give: "brass-key" } }
      ]
    },

    "crypt-riddle": {
      id: "crypt-riddle",
      title: "CRYPT OF THE SYSOP -- The Riddle",
      text: [
        "  I RING BUT NO ONE ANSWERS.",
        "  I ANSWER BUT NO ONE CALLS.",
        "  I KEEP EVERY VOICE I HAVE EVER HELD.",
        "  WHAT AM I?",
        "",
        "  You say the answer out loud, alone,",
        "  in your room, at your desk.",
        "",
        "  The board hears it anyway.",
        "  The board always hears it.",
        "",
        "  Somewhere in the crypt, a lock learns your voice."
      ],
      choices: [
        { label: "Read the riddle again",           target: "crypt-riddle",
          effects: { sanity: -15 } },
        { label: "Step away from the wall",         target: "crypt-hall" }
      ]
    },

    "crypt-door": {
      id: "crypt-door",
      title: "CRYPT OF THE SYSOP -- The Warm Door",
      text: [
        "  The brass key turns like it was cut for",
        "  your hand specifically.",
        "",
        "  Beyond the door is not a room.",
        "  It is an office.  A desk.  A terminal.",
        "  A phone off the hook, mid-call.",
        "",
        "  On the terminal, this board.  This session.",
        "  Your session.  From the other side.",
        "",
        "  There is a chair.",
        "  It is still warm too."
      ],
      choices: [
        { label: "Sit in the chair",                target: "crypt-throne" },
        { label: "Back away and close the door",    target: "crypt-hall",
          effects: { sanity: -10 } }
      ]
    },

    "crypt-throne": {
      id: "crypt-throne",
      title: "CRYPT OF THE SYSOP -- The Office",
      text: [
        "  The chair fits.",
        "",
        "  On the desk, a brass plaque:",
        "  SYSOP -- ANSWERER ON DUTY.",
        "",
        "  The terminal shows a caller on the line.",
        "  The caller is asking who you are.",
        "  The cursor waits for your answer.",
        "",
        "  Carved into the desk, small, where only",
        "  the one sitting here would ever see it,",
        "  is the old password."
      ],
      choices: [
        { label: "Read the carved password",        target: "crypt-secret" },
        { label: "Answer the caller",               target: "end-new-sysop",
          effects: { sanity: -50 } },
        { label: "Smash the terminal and run",      target: "end-escape",
          effects: { sanity: -20 } }
      ]
    },

    "crypt-secret": {
      id: "crypt-secret",
      title: "CRYPT OF THE SYSOP -- The Carving",
      text: [
        "  The carving is old.  Older than the board.",
        "",
        "  It reads:",
        "",
        "    CARRIER-ETERNAL-1993",
        "",
        "  The old password.",
        "",
        "  As you read it, the caller on the terminal",
        "  stops asking who you are.",
        "",
        "  The caller starts asking to be let out."
      ],
      choices: [
        { label: "Memorize the password and stand up",
          target: "crypt-hall",
          effects: { give: "old-password" } },
        { label: "Answer the caller instead",       target: "end-new-sysop",
          effects: { sanity: -50 } }
      ]
    },

    // Task 8: ending nodes
    "end-escape": {
      id: "end-escape",
      title: "** CARRIER LOST **",
      ending: "escape",
      text: [],
      choices: []
    },

    "end-new-sysop": {
      id: "end-new-sysop",
      title: "** SYSOP ACCESS GRANTED **",
      ending: "new-sysop",
      text: [],
      choices: []
    },

    // line-dead is reached automatically when sanity hits 0
    "end-line-dead": {
      id: "end-line-dead",
      title: "** NO CARRIER **",
      ending: "line-dead",
      text: [],
      choices: []
    }

  } // end nodes

}; // end STORY
