export interface NpaSource {
  id: string;
  name: string;
  baseUrl: string;
  searchUrl: string;
  type: "html" | "rss" | "api";
}

export const NPA_SOURCES: NpaSource[] = [
  {
    id: "pravo-gov",
    name: "Официальный интернет-портал правовой информации",
    baseUrl: "http://pravo.gov.ru",
    searchUrl:
      "http://pravo.gov.ru/search/?query=%D1%8D%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BD%D0%BD%D0%B0%D1%8F+%D1%82%D0%BE%D1%80%D0%B3%D0%BE%D0%B2%D0%BB%D1%8F&type=document",
    type: "html",
  },
  {
    id: "publication-pravo",
    name: "Официальный интернет-портал правовой информации (публикации)",
    baseUrl: "http://publication.pravo.gov.ru",
    searchUrl:
      "http://publication.pravo.gov.ru/search?q=%D1%8D%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BD%D0%BD%D0%B0%D1%8F+%D1%82%D0%BE%D1%80%D0%B3%D0%BE%D0%B2%D0%BB%D1%8F",
    type: "html",
  },
  {
    id: "minfin",
    name: "Минфин России",
    baseUrl: "https://minfin.gov.ru",
    searchUrl:
      "https://minfin.gov.ru/ru/search/?q=%D1%8D%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BD%D0%BD%D0%B0%D1%8F+%D1%82%D0%BE%D1%80%D0%B3%D0%BE%D0%B2%D0%BB%D1%8F&section=documents",
    type: "html",
  },
  {
    id: "nalog",
    name: "Федеральная налоговая служба",
    baseUrl: "https://nalog.gov.ru",
    searchUrl:
      "https://nalog.gov.ru/search/?q=%D1%8D%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BD%D0%BD%D0%B0%D1%8F+%D1%82%D0%BE%D1%80%D0%B3%D0%BE%D0%B2%D0%BB%D1%8F&type=all",
    type: "html",
  },
  {
    id: "minpromtorg",
    name: "Минпромторг России",
    baseUrl: "https://minpromtorg.gov.ru",
    searchUrl:
      "https://minpromtorg.gov.ru/search?q=%D1%8D%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BD%D0%BD%D0%B0%D1%8F+%D1%82%D0%BE%D1%80%D0%B3%D0%BE%D0%B2%D0%BB%D1%8F",
    type: "html",
  },
  {
    id: "digital",
    name: "Минцифры России",
    baseUrl: "https://digital.gov.ru",
    searchUrl:
      "https://digital.gov.ru/search/?q=%D1%8D%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BD%D0%BD%D0%B0%D1%8F+%D1%82%D0%BE%D1%80%D0%B3%D0%BE%D0%B2%D0%BB%D1%8F&section=documents",
    type: "html",
  },
  {
    id: "rospotrebnadzor",
    name: "Роспотребнадзор",
    baseUrl: "https://rospotrebnadzor.gov.ru",
    searchUrl:
      "https://rospotrebnadzor.gov.ru/search?q=%D0%B4%D0%B8%D1%81%D1%82%D0%B0%D0%BD%D1%86%D0%B8%D0%BE%D0%BD%D0%BD%D0%B0%D1%8F+%D1%82%D0%BE%D1%80%D0%B3%D0%BE%D0%B2%D0%BB%D1%8F&type=documents",
    type: "html",
  },
];
