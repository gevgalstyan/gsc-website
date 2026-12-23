import { QuestionDeck } from "@/components/question-deck";
import { PublicPageShell } from "@/components/public-page-shell";
import { questions } from "@/lib/questions";
import { getManagedQuestions } from "@/lib/managed-questions";
import { editablePageMetadata, getPublicContent } from "@/lib/site-content";
import { LocalizedText } from "@/components/localized-text";


export const generateMetadata = () => editablePageMetadata("questions", "English Conversation Questions", "Explore Galstyan’s Speaking Club’s conversation-question library by category and English level, with random prompts, translations, favorites, and progress.", "/questions");

export default async function QuestionsPage() {
  const [managedQuestions, content] = await Promise.all([getManagedQuestions(), getPublicContent()]);
  return <PublicPageShell eyebrow={<LocalizedText en="Question library" ru="Библиотека вопросов" />} title={<LocalizedText en="Find a question. Start a conversation." ru="Выберите вопрос и начните разговор." />} intro={<LocalizedText en={content["questions.intro"] || `The GSC library contains ${(questions.length + managedQuestions.length).toLocaleString()} conversation prompts across 20 categories and three English levels. Draw one for practice or bring it to the table.`} ru={`В библиотеке GSC — ${(questions.length + managedQuestions.length).toLocaleString()} тем для разговора, 20 категорий и три уровня английского. Выберите вопрос для практики или обсуждения за столом.`} />} breadcrumbLabel="Questions" breadcrumbPath="/questions"><QuestionDeck showPageLink={false} additionalQuestions={managedQuestions} /></PublicPageShell>;
}
