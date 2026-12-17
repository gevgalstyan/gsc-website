"use client";

/**
 * Interactive conversation-question browser with filters, history, translation, and favorites.
 * Persistence is delegated to useQuestionState so the visual deck stays account-agnostic.
 */

import { useDashboardLanguage } from "@/hooks/use-dashboard-language";
import { ArrowLeft, Copy, Heart, Languages, RotateCcw, Shuffle, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  categories,
  difficultyLabels,
  difficulties,
  questions,
  type CategoryFilter,
  type DifficultyFilter,
  type Question,
} from "@/lib/questions";
import { useQuestionState } from "@/hooks/use-question-state";
import type { InitialQuestionSyncState } from "@/lib/question-sync";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

const EMPTY_QUESTIONS: Question[] = [];

// ======================================================
// QUESTIONS — FILTERING AND DECK NAVIGATION
// ======================================================
export function QuestionDeck({
  showPageLink = true,
  additionalQuestions = EMPTY_QUESTIONS,
  initialSyncState = null,
}: {
  showPageLink?: boolean;
  additionalQuestions?: Question[];
  initialSyncState?: InitialQuestionSyncState | null;
}) {
  const initialQuestions = useMemo(() => [...questions, ...additionalQuestions], [additionalQuestions]);
  const initialDeckState = initialSyncState?.deckState ?? null;
  const initialQuestion = initialDeckState?.currentQuestionId ? initialQuestions.find((item) => item.id === initialDeckState.currentQuestionId) ?? null : null;
  const [category, setCategory] = useState<CategoryFilter>(initialDeckState?.category ?? "all");
  const [difficulty, setDifficulty] = useState<DifficultyFilter>(initialDeckState?.difficulty ?? "all");
  const [question, setQuestion] = useState<Question | null>(initialQuestion);
  const [history, setHistory] = useState<string[]>([]);
  const [favoritesOnly, setFavoritesOnly] = useState(initialDeckState?.favoritesOnly ?? false);
  const [feedback, setFeedback] = useState("");
  const [showTranslation, setShowTranslation] = useState(false);
  const [publishedOverrides, setPublishedOverrides] = useState<Record<string, { english_text: string; russian_text: string }>>({});
  const allQuestions = useMemo(() => [...questions, ...additionalQuestions].map((item) => {
    const override = publishedOverrides[item.id];
    return override ? { ...item, text: override.english_text, translations: { ...item.translations, ru: override.russian_text } } : item;
  }), [additionalQuestions, publishedOverrides]);
  const additionalIds = useMemo(() => additionalQuestions.map((item) => item.id), [additionalQuestions]);
  const ru = useDashboardLanguage().language === "ru";
  const { showImport, importing, importGuest, seen, favorites, deckState, ready, syncError, markExplored, setFavorite, saveDeckState, resetProgress } = useQuestionState(additionalIds, initialSyncState);

  useEffect(() => {
    const client = getSupabaseBrowserClient();
    if (!client) return;
    let active = true;
    const controller = new AbortController();
    const loadPublishedOverrides = async () => {
      const { data } = await client.from("question_overrides").select("question_id,published_english_text,published_russian_text").eq("is_published", true).abortSignal(controller.signal);
      if (!active || !data) return;
      setPublishedOverrides(Object.fromEntries(data.flatMap((row) => row.published_english_text && row.published_russian_text ? [[row.question_id, { english_text: row.published_english_text, russian_text: row.published_russian_text }]] : [])));
    };
    void loadPublishedOverrides().catch(() => { /* Keep bundled questions available when the optional editor table is absent. */ });
    const refresh = () => { if (document.visibilityState === "visible") void loadPublishedOverrides().catch(() => { /* Keep the last published overlay. */ }); };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => { active = false; controller.abort(); window.removeEventListener("focus", refresh); document.removeEventListener("visibilitychange", refresh); };
  }, []);

  const pool = useMemo(
    () => allQuestions.filter((item) =>
      (category === "all" || item.category === category)
      && (difficulty === "all" || item.difficulty === difficulty)
      && (!favoritesOnly || favorites.includes(item.id))),
    [allQuestions, category, difficulty, favorites, favoritesOnly],
  );
  const seenSet = useMemo(() => new Set(seen), [seen]);
  const seenHere = pool.filter((item) => seenSet.has(item.id)).length;
  const remaining = pool.length - seenHere;
  const exhausted = ready && (favoritesOnly ? pool.length === 0 : remaining === 0);
  const categoryLabel = category === "all" ? "All Categories" : category;
  const difficultyLabel = difficulty === "all" ? "All Levels" : difficultyLabels[difficulty];
  const currentFavorite = question ? favorites.includes(question.id) : false;
  const currentQuestion = question ? allQuestions.find((item) => item.id === question.id) ?? question : null;
  const continuationQuestion = deckState?.currentQuestionId ? allQuestions.find((item) => item.id === deckState.currentQuestionId) ?? null : null;
  const canContinue = Boolean(continuationQuestion && continuationQuestion.id !== question?.id);

  function compatible(item: Question, nextCategory = category, nextDifficulty = difficulty, onlyFavorites = favoritesOnly) {
    return (nextCategory === "all" || item.category === nextCategory)
      && (nextDifficulty === "all" || item.difficulty === nextDifficulty)
      && (!onlyFavorites || favorites.includes(item.id));
  }

  function clearCurrentForFilters(nextCategory = category, nextDifficulty = difficulty, onlyFavorites = favoritesOnly) {
    setQuestion(null);
    setShowTranslation(false);
    setHistory((items) => items.filter((id) => {
      const item = allQuestions.find((candidate) => candidate.id === id);
      return item ? compatible(item, nextCategory, nextDifficulty, onlyFavorites) : false;
    }));
    setFeedback("");
  }

  function changeCategory(nextCategory: CategoryFilter) {
    setCategory(nextCategory);
    clearCurrentForFilters(nextCategory, difficulty);
    void saveDeckState({ currentQuestionId: null, category: nextCategory, difficulty, favoritesOnly });
  }

  function changeDifficulty(nextDifficulty: DifficultyFilter) {
    setDifficulty(nextDifficulty);
    clearCurrentForFilters(category, nextDifficulty);
    void saveDeckState({ currentQuestionId: null, category, difficulty: nextDifficulty, favoritesOnly });
  }

  function next() {
    setShowTranslation(false);
    const favoriteChoices = pool.filter((item) => item.id !== question?.id);
    const available = favoritesOnly
      ? (favoriteChoices.length ? favoriteChoices : pool)
      : pool.filter((item) => !seenSet.has(item.id));
    if (!available.length) {
      setQuestion(null);
      return;
    }
    const nextQuestion = available[Math.floor(Math.random() * available.length)];
    if (question) setHistory((items) => [...items, question.id]);
    setQuestion(nextQuestion);
    setFeedback("");
    void markExplored(nextQuestion.id);
    void saveDeckState({ currentQuestionId: nextQuestion.id, category, difficulty, favoritesOnly });
  }

  function reset() {
    if (seenHere > 0 && !window.confirm(`Reset explored progress for ${categoryLabel}, ${difficultyLabel}${favoritesOnly ? ", Favorites" : ""}? Favorites will be kept.`)) return;
    const poolIds = new Set(pool.map((item) => item.id));
    setQuestion(null);
    setShowTranslation(false);
    void resetProgress([...poolIds]);
    void saveDeckState({ currentQuestionId: null, category, difficulty, favoritesOnly });
  }

  function previous() {
    const compatibleHistory = history.filter((id) => {
      const item = allQuestions.find((candidate) => candidate.id === id);
      return item ? pool.some((candidate) => candidate.id === item.id) : false;
    });
    const previousId = compatibleHistory.at(-1);
    if (!previousId) return;
    setHistory(compatibleHistory.slice(0, -1));
    const previousQuestion = allQuestions.find((item) => item.id === previousId) ?? null;
    setQuestion(previousQuestion);
    setShowTranslation(false);
    setFeedback("");
    void saveDeckState({ currentQuestionId: previousQuestion?.id ?? null, category, difficulty, favoritesOnly });
  }

  function toggleFavorite() {
    if (!question) return;
    const removing = favorites.includes(question.id);
    void setFavorite(question.id, removing === false);
    setFeedback(removing ? "Removed from favorites." : "Added to favorites.");
    if (removing && favoritesOnly) {
      setQuestion(null);
      setShowTranslation(false);
      setHistory((items) => items.filter((id) => id !== question.id));
    }
  }

  async function copyQuestion() {
    if (!question) return;
    try {
      await navigator.clipboard.writeText(currentQuestion?.text ?? question.text);
      setFeedback("Copied.");
    } catch {
      setFeedback("Couldn’t copy. Please select the question text instead.");
    }
  }

  function toggleFavoritesView() {
    const nextValue = !favoritesOnly;
    setFavoritesOnly(nextValue);
    clearCurrentForFilters(category, difficulty, nextValue);
    void saveDeckState({ currentQuestionId: null, category, difficulty, favoritesOnly: nextValue });
  }

  function continueWhereLeftOff() {
    if (!deckState || !continuationQuestion) return;
    setCategory(deckState.category);
    setDifficulty(deckState.difficulty);
    setFavoritesOnly(deckState.favoritesOnly);
    setQuestion(continuationQuestion);
    setShowTranslation(false);
    setFeedback("Restored your last question.");
  }

  return (
    <section id="questions" className="section question-section">
      <div className="section-heading">
        <div><span className="eyebrow">Never a silent table</span><h2>One question.<br /><em>Endless conversation.</em></h2></div>
        <p>Choose a category and level, then draw a card. Questions won&apos;t repeat until you reset that pool.{showPageLink && <><br /><Link className="text-link" href="/questions">Explore conversation questions →</Link></>}</p>
      </div>

      <div className="question-filter-bar">
        <div className="level-list" aria-label="Question difficulty">
          <button className={difficulty === "all" ? "active" : ""} aria-pressed={difficulty === "all"} onClick={() => changeDifficulty("all")}>All Levels</button>
          {difficulties.map((level) => (
            <button key={level} className={difficulty === level ? "active" : ""} aria-pressed={difficulty === level} onClick={() => changeDifficulty(level)}>
              <span>{difficultyLabels[level].split(" — ")[0]}</span><small>{difficultyLabels[level].split(" — ")[1]}</small>
            </button>
          ))}
          <button className={`favorites-filter ${favoritesOnly ? "active" : ""}`} aria-pressed={favoritesOnly} onClick={toggleFavoritesView}>
            <Heart aria-hidden="true" /> Favorites <small>{favorites.length}</small>
          </button>
        </div>
        <p className="filter-summary" aria-live="polite">
          <span>{categoryLabel}</span><i>•</i><span>{difficultyLabel}</span>{favoritesOnly && <><i>•</i><span>Favorites</span></>}<strong>{pool.length} available</strong>
        </p>
      </div>
      {canContinue && <button className="continue-question-state" type="button" onClick={continueWhereLeftOff}>Continue where you left off</button>}

      <div className="category-select-wrap">
        <label htmlFor="question-category">Question category</label>
        <select id="question-category" value={category} onChange={(event) => changeCategory(event.target.value as CategoryFilter)}>
          <option value="all">All Categories ({difficulty === "all" ? allQuestions.length : allQuestions.filter((item) => item.difficulty === difficulty).length})</option>
          {categories.map((item) => (
            <option key={item} value={item}>{item} ({allQuestions.filter((question) => question.category === item && (difficulty === "all" || question.difficulty === difficulty)).length})</option>
          ))}
        </select>
      </div>

      <div className="question-layout">
        <div className="category-list" aria-label="Question category">
          <button className={category === "all" ? "active" : ""} aria-pressed={category === "all"} onClick={() => changeCategory("all")}>
            All Categories<span>{difficulty === "all" ? allQuestions.length : allQuestions.filter((item) => item.difficulty === difficulty).length}</span>
          </button>
          {categories.map((item) => (
            <button key={item} className={category === item ? "active" : ""} aria-pressed={category === item} onClick={() => changeCategory(item)}>
              {item}<span>{allQuestions.filter((question) => question.category === item && (difficulty === "all" || question.difficulty === difficulty)).length}</span>
            </button>
          ))}
        </div>

        <div className="question-card">
          <div className="question-card-top">
                <span><Sparkles aria-hidden="true" />{currentQuestion?.category || categoryLabel}</span>
            <b>{ready ? `${seenHere}/${pool.length}` : "—"}</b>
          </div>
          <div className="question-copy" aria-live="polite">
            <div>
              {currentQuestion && (
                <div className="question-meta-row">
                  <span className={`level-badge level-${currentQuestion.difficulty}`}>{difficultyLabels[currentQuestion.difficulty]}</span>
                  {currentQuestion.translations?.ru && (
                    <button
                      className="translate-question"
                      type="button"
                      onClick={() => setShowTranslation((visible) => !visible)}
                      aria-expanded={showTranslation}
                      aria-controls="question-russian-translation"
                    >
                      <Languages aria-hidden="true" />
                      {showTranslation ? "Hide translation" : "Translate"}
                    </button>
                  )}
                </div>
              )}
              <p className="question-english">{currentQuestion?.text || (favoritesOnly && pool.length === 0
                ? "No favorites match this selection yet. Save a question or adjust the filters."
                : exhausted ? "You’ve explored every question in this selection. Reset this pool to start again."
                : "Ready? Draw a question and let the conversation take you somewhere unexpected.")}</p>
              {currentQuestion?.translations?.ru && showTranslation && (
                <div id="question-russian-translation" className="question-translation" lang="ru">
                  <span>Russian translation</span>
                  <p>{currentQuestion.translations.ru}</p>
                </div>
              )}
            </div>
          </div>
          <div className="question-actions" aria-label="Question navigation">
            <button onClick={previous} disabled={!question || !history.some((id) => pool.some((item) => item.id === id))}><ArrowLeft aria-hidden="true" />Previous</button>
            <button className={currentFavorite ? "active" : ""} onClick={toggleFavorite} disabled={!question} aria-pressed={currentFavorite}><Heart aria-hidden="true" />Favorite</button>
            <button onClick={copyQuestion} disabled={!question}><Copy aria-hidden="true" />Copy</button>
            <button className="button button-primary next-question" onClick={next} disabled={!ready || exhausted || pool.length === 0}><Shuffle aria-hidden="true" />Next question</button>
          </div>
          <div className="question-progress-row">
            <div className="deck-progress" role="progressbar" aria-label="Questions explored in selected pool" aria-valuemin={0} aria-valuemax={pool.length} aria-valuenow={seenHere}>
              <span style={{ width: `${pool.length ? seenHere / pool.length * 100 : 0}%` }} />
            </div>
            <button className="reset-pool" onClick={reset} disabled={!ready || seenHere === 0}><RotateCcw aria-hidden="true" />Reset explored</button>
          </div>
          <small>{seenHere} explored <i>•</i> {Math.max(0, remaining)} remaining</small>
          {showImport && <div className="data-notice" lang={ru ? "ru" : "en"}>
            <p>{ru ? "Переносите историю, избранное и настройки колоды только со своего устройства. После переноса гостевые записи будут удалены из браузера." : "Only import your own history, favourites and deck settings. Successful import removes the guest copy from this browser."}</p>
            <button type="button" className="button button-outline-dark" disabled={importing} onClick={importGuest}>{ru ? "Перенести в мой аккаунт" : "Import into my account"}</button>
          </div>}
          <span className="question-feedback" role="status" aria-live="polite">{syncError || feedback}</span>
        </div>
      </div>
    </section>
  );
}
