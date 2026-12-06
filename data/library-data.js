/* =========================================================
   Digital Library & Information Hub — AB English Program
   library-data.js
   ---------------------------------------------------------
   Shared library records for every page.

   This is a JavaScript data file rather than a JSON file on
   purpose: browsers block fetch() for local JSON files when
   index.html is opened directly through file://. Loading the
   data with a normal <script> tag lets the site work both from
   a local server and by double-clicking index.html.

   Edit the `resources` array below to add or update records.
   ========================================================= */

window.LIBRARY_DATA = {
  meta: {
    title: "Digital Library & Information Hub — Sample Library Data",
    updated: "2026-12-06",
    note: "Demonstration records for the AB English Program Digital Library. Cover artwork is custom placeholder art. Bibliographic facts for public-domain classics are real where noted; other records are sample teaching content."
  },
  resources: [
    {
      id: "pride-and-prejudice",
      title: "Pride and Prejudice",
      author: "Jane Austen",
      category: "Fiction",
      resourceType: "eBook",
      description: "A novel of manners following Elizabeth Bennet as she navigates family expectations, social class, and her complicated first impressions of Mr. Darcy.",
      cover: "assets/book-covers/pride-and-prejudice.svg",
      publicationYear: 1813,
      keywords: [
        "classic literature",
        "novel",
        "romance",
        "society",
        "marriage",
        "english literature",
        "jane austen"
      ],
      format: ["PDF", "ePUB"],
      availability: "Catalogue record available",
      rights: "Public domain",
      readUrl: null,
      downloadUrl: null,
      featured: true,
      dateAdded: "2026-11-18",
      placeholder: true
    },
    {
      id: "the-waste-land",
      title: "The Waste Land",
      author: "T. S. Eliot",
      category: "Poetry",
      resourceType: "eBook",
      description: "A landmark modernist poem built from fragmented voices, literary allusions, and images of a world searching for renewal after the First World War.",
      cover: "assets/book-covers/the-waste-land.svg",
      publicationYear: 1922,
      keywords: [
        "modernism",
        "poetry",
        "classic literature",
        "twentieth century",
        "t s eliot",
        "verse"
      ],
      format: ["PDF"],
      availability: "Catalogue record available",
      rights: "Public domain in the United States",
      readUrl: null,
      downloadUrl: null,
      featured: true,
      dateAdded: "2026-11-24",
      placeholder: true
    },
    {
      id: "modern-english-grammar",
      title: "Modern English Grammar",
      author: "A. Carter",
      category: "Grammar",
      resourceType: "Study Guide",
      description: "A concise study guide to English grammar covering sentence structure, parts of speech, punctuation, and common usage questions for academic writing.",
      cover: "assets/book-covers/modern-english-grammar.svg",
      publicationYear: 2021,
      keywords: [
        "grammar",
        "syntax",
        "punctuation",
        "writing",
        "language",
        "study guide",
        "english usage"
      ],
      format: ["PDF"],
      availability: "Reading copy available",
      rights: "Sample educational record",
      readUrl: "materials/grammar/modern-english-grammar.html",
      downloadUrl: null,
      featured: true,
      dateAdded: "2026-11-28",
      placeholder: true
    },
    {
      id: "voices-in-poetry",
      title: "Voices in Poetry",
      author: "Various Authors",
      category: "Poetry",
      resourceType: "eBook",
      description: "A curated anthology of classic and contemporary poems selected for AB English readers, with brief introductions to the poets and their work.",
      cover: "assets/book-covers/voices-in-poetry.svg",
      publicationYear: 2022,
      keywords: [
        "poetry",
        "anthology",
        "verse",
        "classic",
        "contemporary",
        "literary collection"
      ],
      format: ["ePUB"],
      availability: "Catalogue record available",
      rights: "Sample educational record",
      readUrl: null,
      downloadUrl: null,
      featured: true,
      dateAdded: "2026-12-02",
      placeholder: true
    },
    {
      id: "frankenstein",
      title: "Frankenstein",
      author: "Mary Shelley",
      category: "Fiction",
      resourceType: "eBook",
      description: "Mary Shelley's 1818 gothic novel examining scientific ambition, responsibility, and isolation through framed letters and confessions.",
      cover: "assets/book-covers/frankenstein.svg",
      publicationYear: 1818,
      keywords: [
        "gothic",
        "romanticism",
        "novel",
        "fiction",
        "mary shelley",
        "classic literature"
      ],
      format: ["PDF", "ePUB"],
      availability: "Reading copy available",
      rights: "Public domain",
      readUrl: "materials/ebooks/frankenstein-reading-copy.html",
      downloadUrl: null,
      featured: false,
      dateAdded: "2026-12-04",
      placeholder: true
    },
    {
      id: "selected-sonnets",
      title: "Selected Sonnets",
      author: "William Shakespeare",
      category: "Poetry",
      resourceType: "eBook",
      description: "An annotated reading selection of Shakespearean sonnets (18, 116, and 130) prepared for scansion, imagery, and volta analysis.",
      cover: "assets/book-covers/selected-sonnets.svg",
      publicationYear: 1609,
      keywords: [
        "sonnet",
        "shakespeare",
        "renaissance",
        "poetry",
        "verse",
        "meter"
      ],
      format: ["PDF", "ePUB"],
      availability: "Reading copy available",
      rights: "Public domain",
      readUrl: "materials/literature/shakespeare-sonnets.html",
      downloadUrl: null,
      featured: false,
      dateAdded: "2026-12-05",
      placeholder: true
    },
    {
      id: "close-reading-modernist-verse",
      title: "Close Reading Modernist Verse",
      author: "Dr. Elena Reyes",
      category: "Poetry",
      resourceType: "Journal Article",
      description: "An introductory seminar article examining voice switching, fragmentation, and unannotated allusion in 1920s modernist poetry.",
      cover: "assets/book-covers/close-reading-modernist-verse.svg",
      publicationYear: 2024,
      keywords: [
        "modernism",
        "journal article",
        "literary criticism",
        "close reading",
        "allusion",
        "poetry"
      ],
      format: ["PDF"],
      availability: "Reading copy available",
      rights: "Sample educational record",
      readUrl: "materials/journals/close-reading-modernist-verse.html",
      downloadUrl: null,
      featured: false,
      dateAdded: "2026-12-05",
      placeholder: true
    },
    {
      id: "academic-writing-and-rhetoric",
      title: "Academic Writing and Rhetoric",
      author: "Prof. M. Santos",
      category: "Grammar",
      resourceType: "Study Guide",
      description: "A practical guide for AB English students covering arguable thesis statements, quotation integration, and paragraph-level cohesion.",
      cover: "assets/book-covers/academic-writing-and-rhetoric.svg",
      publicationYear: 2025,
      keywords: [
        "rhetoric",
        "academic writing",
        "essay",
        "thesis",
        "grammar",
        "study guide"
      ],
      format: ["PDF", "ePUB"],
      availability: "Reading copy available",
      rights: "Sample educational record",
      readUrl: "materials/study-guides/academic-writing-and-rhetoric.html",
      downloadUrl: null,
      featured: false,
      dateAdded: "2026-12-06",
      placeholder: true
    }
  ]
};
