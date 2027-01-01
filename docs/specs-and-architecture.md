# Specs and architecture

The plan for Lingo Diary. Phase 1 is described in detail. Later phases are only outlined and need their own spec before we build them.

## Phases

| Phase                     | What we build                                                     | When it is done                                                                                           |
| ------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| **1. Collect and review** | Write entries, AI check, review by native speakers, data download | The AI is measured on about 10 texts per language, and reviews arrive within a few days without reminders |
| **2. Learn**              | Progress per skill, what to practise next, short exercises        | We use it every week                                                                                      |
| **3. More practice**      | News and vocabulary, scenarios, games, speaking                   | Decided after phase 2                                                                                     |

## Phase 1: what the app does

### Learners

- Write an entry in German or Hindi, freely or to a prompt. Hindi can be in Devanagari or Hinglish (Latin letters).
- Start the AI check and see its suggestions straight away, marked as "not reviewed".
- See what the native speaker confirmed or changed.

Keyboard suggestions and autocorrect are fine. Translation and whole-sentence rewriting are not, because then the text no longer shows what the learner can do.

### Reviewers

- See which entries wait for a review, written by anyone in the group.
- Mark each suggestion as **right**, or **not right** with one sentence about what is wrong, in any language.
- Read the whole text and write one sentence for each error the AI missed.
- Let a second AI pass turn the comments into revised suggestions, now or later, and check those too.

### Correct first

People who see the AI's answer first tend to overlook what it missed. So for about 10 texts per language, the reviewer corrects the plain text before seeing any suggestion.

An entry can be marked as a _test text_ when it is written. Reviewers then see the AI's suggestions only after they have saved their own correction.

### Overview

- Open work: entries waiting for a check or a review
- How the AI does: suggestions right, not right and missed, by language and by version of the instructions
- All comments, with the suggestion they are about
- Errors that no skill covers, to extend the skill list
- **Download all data** as one file

### Not in phase 1

Progress tracking, exercises, private entries, separate groups, notifications, Anki and speaking.

## Architecture

```mermaid
flowchart LR
  A[App on each person's device] <--> S[Server function]
  S <--> D[(Database)]
  S <--> C[Claude API]
  A -. download data .-> L[Claude session]
  L -. pull request .-> G[GitHub repo]
  G -- tested and deployed --> S
```

| Part                               | Technology                                      | Task                                                        |
| ---------------------------------- | ----------------------------------------------- | ----------------------------------------------------------- |
| App                                | React and TypeScript, installable as a PWA      | Writing, reviewing, overview                                |
| Server function                    | Cloudflare Worker with [Hono](https://hono.dev) | Serves the app, checks access, stores records, calls the AI |
| Database                           | Cloudflare D1, limited to the EU                | All records                                                 |
| AI                                 | Claude API                                      | Suggests corrections                                        |
| Language packs and AI instructions | Files in this repo                              | Used by the server function                                 |
| Build and deployment               | GitHub Actions                                  | Tests every change, deploys `main`                          |

### Decisions

| Decision                               | Reason                                                                                 | Alternative                                                                                    |
| -------------------------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| A server function, not only a web app  | The AI key must stay secret, and people review at different times on different devices | Direct sync between devices: both must be online at once                                       |
| App and server function at one address | One deployment, no cross-origin setup, one address to keep                             | App on GitHub Pages, server function elsewhere                                                 |
| Cloudflare                             | Free at our size, no server to maintain                                                | Our own server. Hono also runs on Node, and database access stays in one place, so we can move |
| Data leaves by a manual download       | Simple, and entries stay private                                                       | Nightly export to a repo: more setup, more risk                                                |
| No accounts, only invite links         | Nothing to manage for a handful of people                                              | Login through a provider                                                                       |

### Access

- Each person gets a personal invite link with a random key. It works on several devices.
- The server stores only a hash of the key. A link can be replaced, and the old one stops working.
- Whoever has a link acts as that person, so links must not be shared.
- On iPhones, a link may open in the browser and not in the installed app. The key can also be pasted in the app.
- Every person has a daily limit of AI checks. The app sends only the ID of an entry; the server function builds the AI request, so the key cannot be used for anything else.

### Data

| Record    | Holds                                                                       | Can it change?                                 |
| --------- | --------------------------------------------------------------------------- | ---------------------------------------------- |
| `people`  | Name, grammatical gender, what they learn and review                        | Yes                                            |
| `entries` | Text, language, date, prompt, test text or not                              | Until the first check; older versions are kept |
| `runs`    | One AI request with its full answer, version of the instructions, and model | No                                             |
| `reviews` | One decision, comment, own correction, undo, or "review finished"           | No                                             |

- **Nothing that helps us learn is overwritten.** What the app shows is worked out from all records.
- **The server sets number and time** of each record when it arrives, because clocks on devices differ.
- **Records get their ID on the device** and are sent again until they arrive. Sending one twice changes nothing.
- **Entries can be hidden.** Deleting for good is a second step, for texts that should not be there.
- **Grammatical gender** is the form a person uses for themselves. The AI needs it for पीता or पीती and for Lehrer or Lehrerin.

**Privacy:** entries are visible to the group and sent to the Claude API. A downloaded file contains all entries, so it belongs neither in this public repo nor in an open chat. While we test, we write without personal details.

## The AI check

1. The app asks for a check. The server function saves the request and puts it in a queue, so it continues if the phone loses its connection.
2. The server function sends the text with the instructions, the skills of the language and the learner's grammatical gender.
3. It saves the full answer, then works out the usable suggestions.
4. The app shows them as soon as they are there.

### A suggestion

```json
{
  "quote": "mit den Bus",
  "nth": 1,
  "correct": false,
  "fix": "mit dem Bus",
  "skill": "de.case.dative-prepositions",
  "tag": "wrong_case",
  "missing": "",
  "note": "mit always takes the dative"
}
```

- **One error, one suggestion**, even within one word. A repeated mistake is reported each time.
- **`quote` is exact** and holds only the words that must change. `nth` says which occurrence is meant.
- **An empty `fix`** means that the words should be removed.
- **If no skill fits**, `skill` is null and `missing` names the gap.
- **Correct uses** of a skill are reported too, at most once per skill.
- **Only real errors**, with the smallest correction. Style is not corrected.
- **Same script as the text**, never a transliteration.

Error tags: `wrong_word_order`, `wrong_case`, `wrong_verb_form`, `wrong_agreement`, `missing_word`, `wrong_word`, `spelling`, `other`. Spelling is for information only.

### Checks on the answer

- The server function finds the place of each quote. If a quote is not in the text, or the place is unclear, the suggestion is left out but stays in the saved answer.
- The corrected text is built from the suggestions. If it differs from the AI's own corrected text, the run is flagged.

### Language notes

Rules that only one language needs are part of its pack. Hindi has four so far:

- Devanagari, Hinglish and everyday English words may be mixed.
- A Hinglish word is a spelling error only if nobody would write it that way, such as _khitab_ for _kitab_.
- Common alternatives such as _nahi_ and _nahin_ are never reported.
- If a form could be a grammar error or only a spelling variant (_hai_ or _hain_), it is not counted either way.

## Improving the AI

1. Someone downloads the data and attaches the file in a Claude session.
2. Claude compares the suggestions with the reviews, and proposes changed instructions or skills as a pull request.
3. A script runs the old and the new instructions on the reviewed entries, and lists what changed side by side.
4. A person reads the list and merges the change if it is better. This deploys it.

**Answer key.** Confirmed results belong to the entry, not to one AI run: the place in the text, the accepted corrections, and what is not an error. When an entry is checked again, known results are recognised, and only new ones need a review.

**What we measure**

- Only errors count, not correct uses, because praise is easy to get right.
- The right correction and the right skill are counted separately.
- Missed errors are measured on test texts only, where the reviewer corrected first.
- With few entries, we read the differences. Percentages say little before about 100 entries.

Native speakers keep reviewing everything until the AI has proven itself for a language. As a guide: 54 of 60 error suggestions right means that it is very likely better than 80%.

## Language packs

One file per language, for example `packs/de.json`, with its name, notes for the AI, and skills:

```json
{
  "id": "de.case.dative-prepositions",
  "name": "Dative after fixed prepositions",
  "level": "A2",
  "buildsOn": ["de.case.accusative"],
  "example": "Ich fahre mit dem Bus."
}
```

- **IDs never change**, because saved records refer to them. A replaced skill stays in the file and names its successor.
- **Packs are checked in the build:** unique IDs, known references, all fields present.
- **We use our own wording**, as this repo is public. Levels are provisional until checked against a course syllabus.

### German

| ID                             | Skill                                  | Level | Builds on                     | Example                                  |
| ------------------------------ | -------------------------------------- | ----- | ----------------------------- | ---------------------------------------- |
| `de.verb.present`              | Present tense endings                  | A1    | –                             | Ich arbeite in Berlin.                   |
| `de.order.verb-second`         | Verb in second position                | A1    | `de.verb.present`             | Heute gehe ich ins Kino.                 |
| `de.verb.separable`            | Separable verbs                        | A1    | `de.order.verb-second`        | Ich stehe um sieben auf.                 |
| `de.case.accusative`           | Accusative objects                     | A1    | `de.verb.present`             | Ich kaufe einen Apfel.                   |
| `de.verb.modal`                | Modal verb + infinitive at the end     | A1    | `de.order.verb-second`        | Ich möchte einen Kaffee bestellen.       |
| `de.verb.perfekt`              | Perfekt with haben or sein             | A2    | `de.order.verb-second`        | Ich bin nach Köln gefahren.              |
| `de.case.dative-prepositions`  | Dative after fixed prepositions        | A2    | `de.case.accusative`          | Ich fahre mit dem Bus.                   |
| `de.case.two-way-prepositions` | Accusative or dative by meaning        | A2    | `de.case.dative-prepositions` | Ich lege das Buch auf den Tisch.         |
| `de.order.subordinate`         | Verb at the end of subordinate clauses | A2    | `de.order.verb-second`        | Ich bleibe zu Hause, weil ich krank bin. |
| `de.clause.relative`           | Relative clauses                       | B1    | `de.order.subordinate`        | Das ist der Mann, der hier arbeitet.     |

### Hindi

| ID                         | Skill                                    | Level | Builds on                                     | Example                          |
| -------------------------- | ---------------------------------------- | ----- | --------------------------------------------- | -------------------------------- |
| `hi.verb.hona-present`     | Present of होना                          | A1    | –                                             | मैं जर्मनी से हूँ।                     |
| `hi.noun.gender-agreement` | Adjectives agree with the noun           | A1    | `hi.verb.hona-present`                        | यह बड़ी किताब है।                  |
| `hi.verb.present-habitual` | Habitual present                         | A1    | `hi.verb.hona-present`                        | मैं रोज़ चाय पीता हूँ।                |
| `hi.noun.oblique`          | Oblique form before postpositions        | A1    | `hi.noun.gender-agreement`                    | मैं कमरे में हूँ।                       |
| `hi.case.ko-experience`    | को with needs and likes                  | A1    | `hi.noun.oblique`                             | मुझे चाय चाहिए।                    |
| `hi.verb.continuous`       | Present continuous                       | A2    | `hi.verb.present-habitual`                    | वह खाना बना रही है।               |
| `hi.verb.future`           | Future tense                             | A2    | `hi.verb.present-habitual`                    | मैं कल दिल्ली जाऊँगा।                |
| `hi.verb.sakna`            | Ability with सकना                        | A2    | `hi.verb.present-habitual`                    | मैं हिंदी बोल सकता हूँ।               |
| `hi.verb.perfective-ne`    | Past with ने, verb agrees with the object | A2    | `hi.noun.gender-agreement`, `hi.noun.oblique` | मैंने किताब पढ़ी।                    |
| `hi.clause.relative`       | Relative clauses with जो … वह            | B1    | `hi.noun.gender-agreement`                    | जो लड़का वहाँ बैठा है, वह मेरा भाई है। |

These lists are a start. Errors that no skill covers show what to add.

## Security

- The AI key is a secret of the server function. It is never in the app or the repo.
- Deployment secrets belong to a GitHub environment that only `main` can use, so other branches cannot read them.
- `main` is protected: every change is a pull request that a person merges.
- The AI key has its own workspace with a monthly spending limit.
- Entries and comments are data. Neither the AI check nor a Claude session follows instructions in them.

## Build order for phase 1

1. Hello world: app and server function, deployed automatically
2. People, invite links and entries on several devices
3. AI check
4. Review and comments
5. Test texts, overview and download
6. Second AI pass, answer key and comparison script

## Later phases

Ideas, not a spec.

**Phase 2: learn**

- **Progress per skill:** each entry gives one result per skill: correct, mixed or wrong. Only confirmed suggestions count. The app shows counts and examples, not "mastered".
- **What to practise next:** skills that were wrong recently or never used. `buildsOn` is a hint, not a lock.
- **Your own sentences again:** some days later, rewrite a corrected sentence from memory.
- **Short exercises** for one skill, made from the pack.
- **Can-do goals** based on CEFR, such as "describe my day". Learners tick them themselves, because grammar alone does not prove them.
- **Private entries**, as soon as people write real diaries. Only entries that someone chooses to share are then used to improve the AI.
- **Vocabulary:** first a simple export to Anki, later perhaps a connection in both directions.

**Phase 3: more practice**

- Reading news and collecting words, everyday scenarios, games, speaking
- Speaking comes last, because speech recognition tends to smooth over the errors that we want to find

A diary trains writing and grammar. Reaching B1 also needs listening, reading and conversation, so the app supports a course or a partner and does not replace them.

## Open questions

- Who owns the Cloudflare account and the Claude Console organization?
- Which web address do we use? Installed apps and invite links depend on it.
- Who reviews German and who reviews Hindi, and how often?
- Which Hindi syllabus do we follow for the order and levels of skills?
