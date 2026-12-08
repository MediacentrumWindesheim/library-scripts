(() => {
  "use strict";

  // --------------------------------------------------
  // CONFIGURATIE
  // --------------------------------------------------

  const GLOBAL_KEY = "__windesheimKohaCarousel_20261208B";
  const FEED =
    "https://bibliotheek.windesheim.nl/public/carrousel.json";
  const ROOT_ID = "windesheim-koha-carousel";

  // Voorkom dubbele initialisatie wanneer Summon
  // hetzelfde script meerdere keren uitvoert.
  if (window[GLOBAL_KEY]) {
    return;
  }

  const state = (window[GLOBAL_KEY] = {
    feedPromise: null,
    initialized: new WeakSet(),
    errorLogged: false,
    styleAdded: false
  });

  // --------------------------------------------------
  // HULPFUNCTIES
  // --------------------------------------------------

  function make(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
      element.className = className;
    }

    if (text !== undefined && text !== null) {
      element.textContent = text;
    }

    return element;
  }

  function safeUrl(value, type) {
    if (!value) return null;

    try {
      const url = new URL(value, window.location.href);

      if (url.protocol !== "https:") {
        return null;
      }

      if (type === "image") {
        if (
          url.hostname === "images-na.ssl-images-amazon.com" ||
          url.hostname === "m.media-amazon.com"
        ) {
          return url.href;
        }

        return null;
      }

      if (type === "link") {
        if (url.hostname === "bibliotheek.windesheim.nl") {
          return url.href;
        }

        return null;
      }

      return null;
    } catch {
      return null;
    }
  }

  // --------------------------------------------------
  // CSS
  // --------------------------------------------------

  function addStyles() {
    if (state.styleAdded) return;

    state.styleAdded = true;

    const style = make("style");

    style.textContent = `
      /*
       * Begrens de carrousel tot de beschikbare breedte.
       * De boeken worden op meerdere regels getoond.
       */
      #${ROOT_ID} {
        display: block;
        width: 100%;
        max-width: 100%;
        min-width: 0;
        overflow: hidden;
        contain: inline-size;
        box-sizing: border-box;
        font-family: inherit;
        color: inherit;
      }

      #${ROOT_ID} *,
      #${ROOT_ID} *::before,
      #${ROOT_ID} *::after {
        box-sizing: border-box;
        min-width: 0;
      }

      #${ROOT_ID} .koha-carousel-group {
        display: block;
        width: 100%;
        max-width: 100%;
        min-width: 0;
        overflow: hidden;
        margin: 0 0 28px;
      }

      #${ROOT_ID} .koha-carousel-heading {
        margin: 0 0 14px;
        font-size: 1.25rem;
        font-weight: 700;
        line-height: 1.3;
      }

      #${ROOT_ID} .koha-carousel-track {
        display: flex;
        flex-wrap: wrap;
        gap: 18px;
        width: 100%;
        max-width: 100%;
        min-width: 0;
        overflow: visible;
        padding: 4px 2px 14px;
      }

      #${ROOT_ID} .koha-carousel-card {
        display: flex;
        flex: 0 0 155px;
        flex-direction: column;
        width: 155px;
        min-width: 0;
        color: inherit;
        text-decoration: none;
      }

      #${ROOT_ID} .koha-carousel-card:focus-visible {
        outline: 3px solid #006bb6;
        outline-offset: 4px;
      }

      #${ROOT_ID} .koha-carousel-image-wrap {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 205px;
        overflow: hidden;
        background: #f3f3f3;
        border-radius: 3px;
      }

      #${ROOT_ID} .koha-carousel-image {
        display: block;
        max-width: 100%;
        max-height: 100%;
        width: auto;
        height: auto;
        object-fit: contain;
      }

      #${ROOT_ID} .koha-carousel-title {
        margin: 9px 0 4px;
        font-size: 0.95rem;
        font-weight: 700;
        line-height: 1.35;
        overflow-wrap: anywhere;
      }

      #${ROOT_ID} .koha-carousel-author {
        margin: 0;
        font-size: 0.85rem;
        line-height: 1.35;
        color: #555;
        overflow-wrap: anywhere;
      }

      #${ROOT_ID} .koha-carousel-more {
        display: inline-block;
        margin-top: 10px;
        font-weight: 700;
      }

      #${ROOT_ID} .koha-carousel-status {
        max-width: 100%;
        padding: 12px 0;
      }

      @media (max-width: 600px) {
        #${ROOT_ID} .koha-carousel-card {
          flex-basis: 135px;
          width: 135px;
        }

        #${ROOT_ID} .koha-carousel-image-wrap {
          height: 180px;
        }
      }
    `;

    document.head.appendChild(style);
  }

  // --------------------------------------------------
  // CARROUSEL OPBOUWEN
  // --------------------------------------------------

  function buildCarousel(group) {
    if (
      !group ||
      !Array.isArray(group.documents) ||
      group.documents.length === 0
    ) {
      return null;
    }

    const section = make("section", "koha-carousel-group");

    const heading = make(
      "h2",
      "koha-carousel-heading",
      group.title || "Aanbevolen boeken"
    );

    section.appendChild(heading);

    const track = make("div", "koha-carousel-track");

    track.setAttribute(
      "aria-label",
      group.title || "Boekencollectie"
    );

    group.documents.forEach((book) => {
      if (!book) return;

      const imageUrl = safeUrl(book.image, "image");
      const bookUrl = safeUrl(book.url, "link");

      if (!imageUrl || !bookUrl) return;

      const card = make("a", "koha-carousel-card");
      card.href = bookUrl;
      card.target = "_blank";
      card.rel = "noopener noreferrer";

      const imageWrap = make(
        "div",
        "koha-carousel-image-wrap"
      );

      const image = make("img", "koha-carousel-image");

      image.src = imageUrl;
      image.alt = book.title || "Boekomslag";
      image.loading = "lazy";
      image.decoding = "async";

      imageWrap.appendChild(image);
      card.appendChild(imageWrap);

      const title = make(
        "div",
        "koha-carousel-title",
        book.title || "Titel onbekend"
      );

      card.appendChild(title);

      if (book.author) {
        const author = make(
          "p",
          "koha-carousel-author",
          book.author
        );

        card.appendChild(author);
      }

      track.appendChild(card);
    });

    if (!track.children.length) {
      return null;
    }

    section.appendChild(track);

    // Link naar de volledige collectie, indien beschikbaar.
    const moreUrl = safeUrl(group.suffixUrl, "link");

    if (moreUrl) {
      const moreLink = make(
        "a",
        "koha-carousel-more",
        "Bekijk alle boeken"
      );

      moreLink.href = moreUrl;
      moreLink.target = "_blank";
      moreLink.rel = "noopener noreferrer";

      section.appendChild(moreLink);
    }

    return section;
  }

  // --------------------------------------------------
  // FEED LADEN EN WEERGEVEN
  // --------------------------------------------------

  async function init(root) {
    if (state.initialized.has(root)) return;

    state.initialized.add(root);
    addStyles();

    const loadingStatus = make(
      "div",
      "koha-carousel-status",
      "Boeken laden…"
    );

    root.replaceChildren(loadingStatus);

    try {
      // Gebruik één gedeelde aanvraag voor de hele pagina.
      if (!state.feedPromise) {
        state.feedPromise = fetch(FEED, {
          method: "GET",
          cache: "no-store",
          headers: {
            Accept: "application/json"
          }
        }).then((response) => {
          if (!response.ok) {
            throw new Error(
              `Feed gaf HTTP-status ${response.status}`
            );
          }

          return response.json();
        });
      }

      const groups = await state.feedPromise;

      if (!Array.isArray(groups)) {
        throw new Error("Ongeldig JSON-formaat in de feed.");
      }

      root.replaceChildren();

      groups.forEach((group) => {
        const carousel = buildCarousel(group);

        if (carousel) {
          root.appendChild(carousel);
        }
      });

      if (root.children.length === 0) {
        root.appendChild(
          make(
            "div",
            "koha-carousel-status",
            "Er zijn momenteel geen boeken beschikbaar."
          )
        );
      }
    } catch (error) {
      if (!state.errorLogged) {
        console.error("Koha carousel: laden mislukt.", error);
        state.errorLogged = true;
      }

      root.replaceChildren(
        make(
          "div",
          "koha-carousel-status",
          "De boeken zijn momenteel niet beschikbaar."
        )
      );
    }
  }

  // --------------------------------------------------
  // SUMMON: PANEL VINDEN EN INITIALISEREN
  // --------------------------------------------------

  // Eenmalig initialiseren.
  // Het script staat direct na de carousel-div in het Custom Panel.
  const root = document.getElementById(ROOT_ID);

  if (root) {
    init(root);
  } else {
    console.warn(
      "Koha carousel: container niet gevonden. Geen nieuwe verzoeken gestart."
    );
  }
})();
