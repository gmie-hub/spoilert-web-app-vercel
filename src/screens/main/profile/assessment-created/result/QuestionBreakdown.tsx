import type { ResultAnswer } from "../types";

const Verdict = ({ correct }: { correct: boolean }) => (
  <span
    className={`inline-flex h-5 shrink-0 items-center rounded-md border px-2 text-xs font-medium ${
      correct
        ? "border-green/30 bg-green-light text-green"
        : "border-red/30 bg-red/10 text-red"
    }`}
  >
    {correct ? "Correct" : "Incorrect"}
  </span>
);

// Each question with whether it was answered rightly. A wrong answer also
// shows what was put and what it should have been.
const QuestionBreakdown = ({ answers }: { answers: ResultAnswer[] }) => (
  <section>
    <h2 className="text-lg font-semibold leading-7 text-black">
      Question Breakdown
    </h2>

    <ol className="mt-3 flex flex-col gap-4">
      {answers.map((answer, index) => (
        <li
          key={answer.id}
          className="rounded-xl border border-gray-lightest bg-white p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-medium uppercase leading-5 text-gray">
              Question {index + 1}
            </p>
            <Verdict correct={answer.correct} />
          </div>

          <p className="mt-2 whitespace-pre-line break-words text-base font-semibold leading-6 text-black">
            {answer.text}
          </p>

          {!answer.correct && (
            <div className="mt-3 rounded-lg border border-red/20 bg-red/10 px-3 py-2">
              <p className="break-words text-sm font-semibold leading-5 text-red">
                Answered: {answer.answered?.trim() || "No answer"}
              </p>
              <p className="mt-1 break-words text-sm leading-5 text-gray">
                {answer.type === "multiple-choice"
                  ? "Correct Option"
                  : "Correct Answer"}
                : {answer.correctAnswer}
              </p>
            </div>
          )}
        </li>
      ))}
    </ol>
  </section>
);

export default QuestionBreakdown;
