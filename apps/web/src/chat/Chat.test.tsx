import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { articleAt, articleListAt } from "../data/articles";
import * as tr from "../data/content.tr";
import { listAt } from "../data/listPages";
import { projectAt } from "../data/projectPages";
import { serviceAt } from "../data/servicePages";
import { uiText } from "../i18n/ui";
import { SECTIONS } from "../lib/stats";
import { renderWithProviders } from "../test/test-utils";
import Chat from "./Chat";
import ChatWindow from "./ChatWindow";
import { kindOf } from "./icons";
import { findSample, sampleAnswer } from "./samples";
import { suggestionsFor } from "./suggestions";
import { chatText } from "./text";
import { isUnanswered, topicOf } from "./topic";

const text = chatText.tr;

const fetchMock = vi.fn();

// jsdom does not open dialogs
beforeEach(() => {
  sessionStorage.clear();
  // No local assistant: sample answers
  fetchMock.mockReset().mockRejectedValue(new TypeError("Failed to fetch"));
  vi.stubGlobal("fetch", fetchMock);
  const open = function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.show = open;
  HTMLDialogElement.prototype.showModal = open;
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
  };
});
afterEach(() => {
  vi.useRealTimers();
});

describe("Chat", () => {
  it("opens from its button, closes with Escape and gives the focus back", async () => {
    renderWithProviders(<Chat />, { route: "/tr/hizmetler" });
    fireEvent.click(screen.getByRole("button", { name: uiText.tr.openChat }));
    const dialog = await screen.findByRole("dialog", { name: text.title });
    expect(screen.queryByRole("button", { name: uiText.tr.openChat })).not.toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(screen.getByRole("button", { name: uiText.tr.openChat })).toHaveFocus();
  });

  it("greets once in a visit; the greeting opens the window too", async () => {
    const hello = () => screen.queryByRole("button", { name: uiText.tr.chatHello });
    const first = renderWithProviders(<Chat />, { route: "/tr/hizmetler" });
    fireEvent.click(hello()!);
    expect(await screen.findByRole("dialog", { name: text.title })).toBeInTheDocument();
    first.unmount();
    const second = renderWithProviders(<Chat />, { route: "/tr/hizmetler" });
    expect(hello()).toBeNull();
    second.unmount();
    sessionStorage.clear();
    renderWithProviders(<Chat />, { route: "/tr/hizmetler" });
    fireEvent.click(screen.getByRole("button", { name: uiText.tr.closeHello }));
    expect(hello()).toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("stays out of the hero and the admin panel", () => {
    for (const route of ["/", "/tr", "/admin"]) {
      const { unmount } = renderWithProviders(<Chat />, { route });
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
      unmount();
    }
  });
});

describe("ChatWindow", () => {
  const mood = () => document.querySelector("header .orb")!.getAttribute("data-mood");

  const open = () => renderWithProviders(<ChatWindow isOpen onClose={() => {}} />, { route: "/tr" });
  const wait = () => act(() => vi.advanceTimersByTimeAsync(1000));

  it("answers a suggested question with links, and starts again", async () => {
    vi.useFakeTimers();
    open();
    fireEvent.click(screen.getByRole("button", { name: text.questions[1] }));
    expect(screen.getByText(text.thinking)).toBeInTheDocument();
    expect(mood()).toBe("thinking");
    await wait();
    expect(mood()).toBe("happy");
    expect(screen.getByRole("log")).toHaveTextContent(tr.services[0].title);
    expect(screen.getByRole("link", { name: /Tüm hizmetler/ })).toHaveAttribute("href", "/tr/hizmetler");
    fireEvent.click(screen.getByRole("button", { name: text.restart }));
    expect(screen.getByRole("list", { name: text.suggestions })).toBeInTheDocument();
  });

  it("sends with Enter and offers an e-mail when the site has no answer", async () => {
    vi.useFakeTimers();
    open();
    const input = screen.getByRole("textbox", { name: text.question });
    fireEvent.change(input, { target: { value: "Telefon numarası kaç?" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(input).toHaveValue("");
    await wait();
    expect(screen.getByRole("log")).toHaveTextContent(text.unknown);
    expect(mood()).toBe("unsure");
    expect(screen.getByRole("link", { name: text.mail })).toHaveAttribute("href", expect.stringContaining(encodeURIComponent("Telefon numarası kaç?")));
  });
});

describe("the assistant's answers", () => {
  const send = (question: string) => {
    fireEvent.change(screen.getByRole("textbox"), { target: { value: question } });
    fireEvent.click(screen.getByRole("button", { name: text.send }));
  };
  const answer = (value: object) => Response.json({ links: [], canMail: false, ...value });
  const log = () => screen.getByRole("log");

  beforeEach(() => {
    renderWithProviders(<ChatWindow isOpen onClose={() => {}} />, { route: "/tr" });
  });

  it("send the conversation so far along with the next question", async () => {
    fetchMock.mockResolvedValueOnce(answer({ text: "Birinci cevap" })).mockResolvedValueOnce(answer({ text: "İkinci cevap" }));
    send("Birinci soru");
    await waitFor(() => expect(log()).toHaveTextContent("Birinci cevap"));
    expect(screen.queryByText(text.preview)).not.toBeInTheDocument();
    send("İkinci soru");
    await waitFor(() => expect(log()).toHaveTextContent("İkinci cevap"));
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ question: "Birinci soru", lang: "tr", history: [], page: "/tr" });
    expect(JSON.parse(fetchMock.mock.calls[1][1].body).history).toEqual([{ question: "Birinci soru", answer: "Birinci cevap" }]);
  });

  it("lead on with follow-up questions, only below the newest answer", async () => {
    fetchMock.mockResolvedValueOnce(answer({ text: "Birinci cevap", next: ["OEE nasıl hesaplanır?"] })).mockResolvedValueOnce(answer({ text: "İkinci cevap", next: ["İlk adım ne?"] }));
    send("Birinci soru");
    fireEvent.click(await screen.findByRole("button", { name: "OEE nasıl hesaplanır?" }));
    await screen.findByRole("button", { name: "İlk adım ne?" });
    expect(JSON.parse(fetchMock.mock.calls[1][1].body).question).toBe("OEE nasıl hesaplanır?");
    expect(screen.getAllByRole("list", { name: text.followUps })).toHaveLength(1);
    expect(screen.queryByRole("button", { name: "OEE nasıl hesaplanır?" })).not.toBeInTheDocument();
  });

  it("say when the limit is reached", async () => {
    fetchMock.mockResolvedValueOnce(new Response("{}", { status: 429 }));
    send("Soru");
    await waitFor(() => expect(log()).toHaveTextContent(text.limited));
    expect(screen.getByRole("link", { name: text.mail })).toBeInTheDocument();
  });

  it("can be asked for again after an error", async () => {
    fetchMock.mockResolvedValueOnce(new Response("{}", { status: 502 })).mockResolvedValueOnce(answer({ text: "Cevap" }));
    send("Soru");
    fireEvent.click(await screen.findByRole("button", { name: text.retry }));
    await waitFor(() => expect(log()).toHaveTextContent("Cevap"));
    expect(screen.queryByText(text.failed)).not.toBeInTheDocument();
  });
});

describe("the orb", () => {
  const to = (...paths: string[]) => ({ text: "", links: paths.map((path) => ({ to: path, label: "" })) });

  it("takes the colour of the subject of the answer, or of the page", () => {
    expect(topicOf(to("/tr/projeler/kamerayla-is-guvenligi"), "/tr")).toBe("safety");
    expect(topicOf(to("/services/energy-analytics"), "/")).toBe("energy");
    expect(topicOf(to("/tr#security"), "/tr")).toBe("network");
    expect(topicOf(to("/tr#resume", "/publications/ecg-fpga-digital-filter-design-2020"), "/tr")).toBe("reading");
    expect(topicOf(to(), "/tr/yazilar/oee-nedir")).toBe("reading");
    expect(topicOf(to("/tr#contact"), "/tr")).toBeUndefined();
  });

  it("knows when the site had no answer", () => {
    const answer = (text: string, canMail = true) => isUnanswered({ ...to("/tr#contact"), text, canMail });
    for (const text of ["Sitede telefon numarası bilgisi bulunmuyor.", "Sitede bu konuda bilgi yok.", "Bu bilgi sitede yer almıyor.", "The site does not list Emre’s phone number.", "I can’t accept a job offer."]) expect(answer(text)).toBe(true);
    expect(answer("Emre'ye e-posta ile ulaşabilirsiniz.")).toBe(false);
    expect(answer("Skor makineyi durdurmaz; bu sitede belirtilmiyor.", false)).toBe(false);
  });

  it("shows what the assistant is doing", async () => {
    renderWithProviders(<ChatWindow isOpen onClose={() => {}} />, { route: "/tr" });
    const mood = () => document.querySelector(".orb-place .orb")?.getAttribute("data-mood");
    expect(mood()).toBe("idle");
    fetchMock.mockResolvedValueOnce(Response.json({ text: "Sitede bu konuda bilgi yok.", links: [], next: [], canMail: true }));
    fireEvent.click(screen.getByRole("button", { name: text.questions[0] }));
    expect(mood()).toBe("thinking");
    await waitFor(() => expect(mood()).toBe("unsure"));
    // The one in the title, and the copy that glides
    expect(document.querySelectorAll(".orb")).toHaveLength(2);
  });

  it("does not write an answer again when the window opens again", async () => {
    renderWithProviders(<ChatWindow isOpen onClose={() => {}} />, { route: "/tr" });
    fetchMock.mockResolvedValueOnce(Response.json({ text: "Kısa cevap", links: [], next: [], canMail: false }));
    fireEvent.click(screen.getByRole("button", { name: text.questions[0] }));
    await waitFor(() => expect(document.querySelectorAll(".chat-word")).toHaveLength(2));
    fireEvent.click(screen.getByRole("button", { name: text.close }));
    expect(document.querySelectorAll(".chat-word")).toHaveLength(0);
    expect(screen.getByRole("log", { hidden: true })).toHaveTextContent("Kısa cevap");
  });

  it("names what a link leads to", () => {
    expect(["/tr#security", "/projects", "/tr/yazilar", "/services/energy-analytics", "/tr/projeler/toz-izleme", "/articles/what-is-oee", "/publications/ecg-fpga-digital-filter-design-2020"].map(kindOf)).toEqual(["section", "list", "list", "service", "project", "article", "publication"]);
  });

  it("points at the place of a link, and is still there on wide screens", async () => {
    const onShow = vi.fn();
    fetchMock.mockResolvedValueOnce(Response.json({ text: "Cevap", links: [{ to: "/tr#security", label: "Siber Güvenlik" }], next: [], canMail: false }));
    renderWithProviders(<ChatWindow isOpen onClose={() => {}} onShow={onShow} />, { route: "/tr" });
    fireEvent.click(screen.getByRole("button", { name: text.questions[0] }));
    fireEvent.click(await screen.findByRole("link", { name: /Bölüm\s*Siber Güvenlik/ }));
    expect(onShow).toHaveBeenCalledWith("/tr#security");
  });
});

describe("suggested questions", () => {
  it.each(["en", "tr"] as const)("fit the page they are on (%s)", (lang) => {
    const { questions, pageQuestions } = chatText[lang];
    const paths = lang === "tr" ? ["/tr/yazilar/oee-nedir", "/tr/hizmetler/yapay-zeka-otomasyonu", "/tr/projeler/toz-izleme/"] : ["/articles/what-is-oee", "/services/applied-ai-automation", "/projects/dust-monitoring"];
    const [article, service, project] = paths.map((path) => suggestionsFor(path, lang));
    expect(article).toEqual(pageQuestions.article);
    expect(service).toEqual(expect.arrayContaining([...pageQuestions.service]));
    expect(project).toHaveLength(pageQuestions.project.length + 2);
    expect(suggestionsFor("/publications/ecg-fpga-digital-filter-design-2020", lang)).toEqual(pageQuestions.publication);
    expect(suggestionsFor(lang === "tr" ? "/tr/yazilar" : "/articles", lang)[0]).toBe(pageQuestions.lists.articles);
    expect(suggestionsFor(lang === "tr" ? "/tr" : "/", lang)).toEqual(questions);
  });
});

describe("sample answers", () => {
  it.each(["en", "tr"] as const)("only link to pages that exist (%s)", async (lang) => {
    vi.useFakeTimers();
    const questions = [...chatText[lang].questions, ...(lang === "tr" ? tr.faq.map((f) => f.question) : [])];
    for (const question of questions) {
      const waiting = sampleAnswer(question, lang);
      await vi.advanceTimersByTimeAsync(1000);
      const { links } = await waiting;
      expect(links.length).toBeGreaterThan(0);
      for (const { to } of links) {
        const [path, section] = to.split("#");
        if (section) expect(SECTIONS).toContain(section);
        else expect(listAt(path) || serviceAt(path) || projectAt(path) || articleAt(path) || articleListAt(path)).toBeTruthy();
      }
    }
  });

  it("finds the subject of a question in other words", () => {
    const [who, uns, , network] = tr.faq;
    expect(findSample("UNS ne demek", "tr")?.text).toBe(uns.answer);
    expect(findSample("fabrikanın ağını saldırılardan korumak", "tr")?.text).toBe(network.answer);
    expect(findSample("Emre Çancıoğlu kimdir?", "tr")?.text).toBe(who.answer);
    expect(findSample("bugün hava nasıl", "tr")).toBeUndefined();
  });
});
