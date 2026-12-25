# Folio · English practice

## Start here

Open [Folio.html](../Folio.html) with Chrome or Edge. Choose **Tests → My PDFs** for your private collection or **Tests → Folio tests** for 16 original quizzes, including ten TOEFL grammar sets of 20 questions. **Practice** offers vocabulary by difficulty and phrasal verbs by main verb. Choose Easy, Medium, Hard, a verb such as get or take, or one of your lists, and random questions continue until you stop. **Word bank** lets you browse meanings and read the sources.

You can close a test and return from **Tests → In progress**. After a test, use **Review missed** to try only the questions you missed. Review updates your latest score. Retaking a full test replaces its previous score.

Use the letter keys for the choices shown, or number keys 1–9 and 0 for the tenth answer. Press Enter to continue after answering.

## Where everything lives

| Item | File or location |
| --- | --- |
| Personal study app, including the imported questions | [Folio.html](../Folio.html) |
| Vocabulary list, definitions, examples and passages | [data/words.json](data/words.json) |
| Phrasal verbs, in the same format | [data/phrasal-verbs.json](data/phrasal-verbs.json) |
| American pronunciations for about 85,000 words | [data/pronunciations.txt](data/pronunciations.txt) |
| Meanings of about 39,000 words, shown for answer choices | [data/definitions.txt](data/definitions.txt) |
| Everyday questions for quick replies, each with two possible replies | [data/replies.json](data/replies.json) |
| Original grammar and vocabulary tests | [data/original.json](data/original.json) |
| Extra public examples | [data/original-lines.json](data/original-lines.json) |
| Public directory of links to the publisher | [data/links.json](data/links.json) |
| App layout, design and behavior | [app](app/) |
| Fonts, licenses, illustrations and prompts | [assets](assets/) |
| Easy, Medium and Hard pictures, drawn from a photo of the village | [tools/make_village_art.py](tools/make_village_art.py) |
| Private question bank and file inventory | [private/imported.json](private/imported.json) |
| Questions written from your own notes, marked with a pencil | [private/notes.json](private/notes.json) |
| Original folder used for PDF links | [private/pdf-folder.txt](private/pdf-folder.txt) |
| Standalone web edition | [Web/index.html](../Web/index.html) |
| Login settings and access rules | [data/account.json](data/account.json), [firestore.rules](firestore.rules) |
| Personal additions, bookmarks, answers and progress | Browser storage on the device where you study, and your account when you are logged in |

The local file and the website have separate storage. Each visitor starts with their own study history. Logging in to the same account in both keeps them in step. Local file storage can depend on the browser and the full file path. Open the same file in the same browser to continue.

**Back up your work** through **Progress → Back up data → Export backup**. Save the downloaded JSON somewhere private. Use **Restore backup** in the same menu to transfer your words and scores. Restoring replaces the current progress. Tests absent from the destination edition are skipped, so keep your original laptop backup.

**Progress → Over time** graphs the questions you have answered and your accuracy from your first visit until now. It counts practice and the test library, including skips. Accuracy covers the latest 10 answers at each moment, so 10 correct in a row reaches 100%. Each axis has a normal and a logarithmic scale, which apply to both graphs. The logarithmic time axis counts back from now and gives recent answers more room. Change `accuracyWindow` in `app/history.js` to use another number. Answers from before the graph was added have no saved times and are left out.

## Quick replies

**Practice → Quick replies** gives 40 everyday questions from drivers, professors, doctors, friends and others. You answer in one natural sentence. Folio checks the length and a few common slips, shows two other good replies, and keeps yours under **Progress**. It does not mark a reply right or wrong, because many different replies can be good, so replies are not part of your accuracy.

**Score it with Claude** appears in `Folio.html` and on the website when you are logged in. It opens the owner's private Claude page, which only the owner can open, on the same question and copies the reply. The website holds no Claude API key. Never add one, because anyone could copy it from the page.

Questions are in `data/replies.json`. Add new ones at the end with the next `id`, and keep existing ids, because saved replies refer to them.

## Guess the word

**Practice → Guess the word** shows a definition, and you type the word. The first hint shows one box for each letter, and each hint after that fills in one random letter, until the whole word is open. Select the hint button or tap Shift on its own. Words are worth 100 points in Easy, 150 in Medium and 200 in Hard. Letter boxes cost 20% of that, the letters share the other 80%, and a wrong guess costs 10%. A fully opened word earns nothing and ends the run of words, but costs no life. A one-letter spelling slip is free, and words in a row earn a bonus of up to 50 points. Giving up, or a wrong guess that takes a word's last points, costs one of three lives.

The ten best results appear on a chart, and scores sync with your account. A game in progress ends if you close or reload the page, but its score is already saved. The game does not change your review list or accuracy. It leaves out definitions that contain the answer, and answers longer than three words or 14 letters. The rules are at the top of `app/game.js`.

## Letter hunt

**Practice → Letter hunt** hides a word of 4 to 7 letters from the word bank. You have six tries. After each guess, a green tile means the letter is in the right place, and an orange tile means it belongs in another place. Letters that are not in the word turn gray on the on-screen keyboard, but you can still use them in a guess. Right-click a letter on that keyboard, or press and hold it on a phone, to dim it as a note to yourself. A dimmed letter can still be typed. A guess Folio does not know costs no try. The hint shows the meaning.

A chart shows how many tries you needed, for up to the last 500 words, and results sync with your account. Words you have not played come first. A word in progress is lost if you close or reload the page. The game does not change your review list or accuracy. The rules are at the top of `app/hunt.js`.

## Login and saved progress

Select **Log in to save progress** at the bottom of any page. Folio adds the progress already in that browser to your account, then saves each change to both. You stay logged in, and answers given offline sync when you reconnect. The account stores words, bookmarks, answers, replies, game results and scores. It holds the imported questions only if you copy them there yourself, as described below.

The login uses a free Firebase project. To set it up:

1. In the Firebase console, enable **Email/Password** under **Authentication** and add yourself under **Users**. Folio has no sign-up form.
2. Create a Firestore database in production mode and publish [firestore.rules](firestore.rules) as its rules.
3. Register a web app under **Project settings**, copy its `apiKey` and `projectId` into [data/account.json](data/account.json), and rebuild. These values identify the project and are not secrets. Never put a password in this folder.

With empty values in `data/account.json`, the login is hidden and progress stays in the browser.

### Your imported questions on the website

The public website and this repository never contain the imported questions. To take them on the website, copy them to your own account:

1. Publish the current [firestore.rules](firestore.rules) in the Firebase console under **Firestore Database → Rules**. The `questions` rule lets each account open only its own copy.
2. Open `Folio.html`, log in, and choose **Tests → My PDFs → Copy to my website**.
3. Log in on the website. The tests appear under **Tests → My PDFs** in place of the publisher links, and other visitors still see the links.

Both editions use the same test IDs, so a test started in one continues in the other. The website keeps a copy in the browser for offline use and removes it when you log out. PDF page buttons appear only in `Folio.html`. The same button copies the quotations in `private/quotes.json`, which appear on the website only while you are logged in. After changing a file in `private/`, rebuild and choose **Copy again**. The compressed copy is a single Firestore document, which must stay under 1 MiB.

## Pronunciation

After you answer, and in each word's details, the speaker button reads the word aloud and the phonetic spelling (IPA) appears beside it. Both are American. The voice comes from the browser or device; some browser voices send the word to the browser's own speech service and need the internet, and Folio falls back to an installed voice.

Built-in words use the `ipa` field in `data/words.json`. Any other word, including your own, is looked up in `data/pronunciations.txt`, which `tools/make_pronunciations.py` generates from the [CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict). A word missing from that list still has the speaker button.

## Meanings of the answers

Right-click an answer in practice or in a test to see its meaning in a small area under it. On a phone or tablet, press and hold the answer. Do the same again, or press Esc, to close it. This does not choose the answer or change the score.

`app/define.js` looks for a meaning in this order: Folio's own word lists and `app/gloss.js`, its notes for grammar words such as “although”, and then `data/definitions.txt`. A verb form such as “had been going” shows its tense and the main verb. A longer answer shows the main words in it. Everything works offline, and no answer is sent anywhere.

`tools/make_definitions.py` generates `data/definitions.txt` from [WordNet 3.1](https://wordnet.princeton.edu/), whose license is in `assets/wordnet.txt`. The list of words comes from general word lists, never from the private tests or notes.

## Personal PDF library

All 176 original PDFs remain in OneDrive. The study copy contains 167 distinct tests and 4,445 questions across 14 topics. Two individual files repeat existing tests, and seven merged files collect those same tests. A quiz works without the PDFs. The PDF page buttons need access to the originals at their existing paths. The publisher links need internet access.

The importer preserved the original keys. The reader uses the publisher's updated answers for [test 291](https://englishtestsonline.com/upper-level-vocabulary-test-5/) questions 35 and 40, [test 624](https://englishtestsonline.com/grammar-word-order-punctuation-diagnostic-test-with-answers-8/) question 2 and [test 627](https://englishtestsonline.com/grammar-word-order-punctuation-diagnostic-test-with-answers-11/) question 2. Where the updated answer differs, the data keeps the old one as `printedAnswer`. Notes after grading explain corrections, including four restored “Both” choices. Thirteen questions repeat a wrong choice as printed. Answer choices use zero-based indices in the data, so 0 represents A. As with any answer key, check the original when an answer seems questionable.

## Editing the project

Open this folder in VS Code. The readable data and code in this folder are the source for both editions. Editing the built HTML directly will make your changes easy to lose on a rebuild.

1. Back up any file you want to edit. In `data/words.json` each vertical bar in a sentence marks the missing word. Keep four distinct distractors. The `level` is an estimated CEFR level from `A1` to `C2`, not one from a published word list. It decides its practice category: Easy is A1 to B1, Medium is B2, and Hard is C1 and C2. A word without a level appears only under **All words** and your own lists. Phrasal verbs are in `data/phrasal-verbs.json`, where `verb` names the main verb. A verb with four or more entries gets its own category, and the rest share **Other verbs**. A term can appear in only one of the two files. An optional `form` is the wording shown in the sentence when it differs from the entry, `extra` lists more sentences for the same meaning (each with its own `line`, `hint` and `ref`, and optionally `form`, `reading` or `choices`) that practice rotates through, the optional `private/quotes.json` adds quotations to `Folio.html`, and **Copy to my website** takes them to your account, `compare` lists related entries, and the highest `batch` number appears under **Latest additions** in the Word bank. For an original test in `data/original.json`, keep a stable test ID and the order of its questions so saved progress continues to match.
2. Open a terminal in this **Folio Project** folder. Run `python build.py` to rebuild the two HTML files. Python 3 is sufficient for this step. This command leaves your original PDFs unchanged.
3. To rebuild just the public file, run `python build.py --web-only`. Rebuilding does not publish. The public package contains a single file, `Web/index.html`. Share only the website address or that file.
4. The optional extraction script in `private/importer.py` uses PyMuPDF and is tailored to this specific collection. It is not required to use Folio. Review the file manifest and the notes before replacing the private bank with another import.

## Public edition

[Open the hosted edition](https://folio-english-practice.thankfulseed512.chatgpt.site). It includes 1,727 entries, 292 of them in the phrasal verb list, 260 original quiz questions with explanations and 167 external links under **Tests → More practice**, which your own tests replace when you log in. Six example sentences replace selected source passages in this edition.

Keep **Folio.html**, **Folio Project** and exported backups private. [English Tests Online’s terms](https://englishtestsonline.com/terms-of-use/) allow links to the publisher and restrict republication of the test content. Obtain permission before offering the imported material publicly. Build future paid content from original lessons or material licensed for your intended use. The current version has no ads or payment system.

