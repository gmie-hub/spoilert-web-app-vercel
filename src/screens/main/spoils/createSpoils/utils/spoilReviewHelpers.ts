import toast from "react-hot-toast";

import useCreateSpoilStore from "@spt/store/createSpoilStore";
import {
  endUploadSession,
  startUploadSession,
} from "@spt/store/uploadProgressStore";
import type { OutlineData } from "@spt/types";
import api from "@spt/utils/apiClient";
import {
  type ReportCreationFailure,
  getApiErrorMessage,
} from "@spt/utils/creationFailures";

import { createQuizAndQuestions } from "./quizHelpers";

export const isServerEntityId = (value: string | number) => /^\d+$/.test(String(value));

// After a spoil is created it returns an id. Any spoil with a selected
// certificate template — free or paid — sends it up:
// POST /certificates/template/spoil with the certificate payload plus the new
// spoil_id.
export const createSpoilCertificateTemplate = async (
  spoilId: number | string,
  onStepFailed?: ReportCreationFailure,
) => {
  const { certificateTemplate } = useCreateSpoilStore.getState();

  if (!certificateTemplate?.templateContent) {
    return null;
  }

  const payload = {
    template: {
      name: certificateTemplate.name,
      certificate_template_name: certificateTemplate.templateFileName ?? null,
      template_content: certificateTemplate.templateContent,
    },
    spoil_id: spoilId,
  };

  try {
    const res = await api.post("/certificates/template/spoil", payload);
    // eslint-disable-next-line no-console
    console.log("Created certificate template for spoil", spoilId, res?.data ?? res);
    return res;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Failed to create certificate template for spoil", spoilId, err);
    onStepFailed?.({
      id: `certificate-${spoilId}`,
      kind: "certificate",
      label: "Certificate template",
      actionLabel: "Recreate Certificate",
      message: getApiErrorMessage(err, "Failed to attach the certificate template"),
      retry: async () => {
        const res = await api.post("/certificates/template/spoil", payload);

        return res;
      },
    });

    return null;
  }
};

const getLessonUpdatePayload = (lesson: OutlineData["modules"][number]["lessons"][number]) => ({
  lessonId: lesson.id,
  title: lesson.title,
  type: lesson.type,
  content: lesson.type === "text" ? lesson.content : undefined,
  file: lesson.file instanceof File ? lesson.file : null,
  description: lesson.description ?? "",
});

// The cover arrives in the same shapes the create/update handlers accept.
const getCoverFile = (cover: unknown): File | null => {
  if (cover instanceof File) return cover;
  if (Array.isArray(cover) && cover[0] instanceof File) return cover[0];
  if (cover && typeof cover === "object" && (cover as any).file instanceof File) {
    return (cover as any).file;
  }

  return null;
};

/**
 * The files that saving the current draft will send, in the order they go: the
 * cover, a simple spoil's lesson file, then each module's lesson files. It
 * follows the same rules the handlers use to attach a file, so every file
 * listed is one that really goes up. A cover kept as a data URL only becomes a
 * file at send time and joins the upload list then.
 */
export const collectDraftUploadFiles = ({
  isEditMode,
  selectedType,
}: {
  isEditMode: boolean;
  selectedType: string;
}): File[] => {
  const { basics, outline } = useCreateSpoilStore.getState();
  const files: File[] = [];

  const cover = getCoverFile(basics?.coverImage ?? (basics as any)?.image ?? null);
  if (cover) files.push(cover);

  const lessonFile = (basics as any)?.lessonFile;
  if (selectedType === "simple" && lessonFile instanceof File) {
    files.push(lessonFile);
  }

  // Creating sends every outlined module; an edit syncs the outline only for
  // non-simple spoils.
  const sendsOutline = !isEditMode || selectedType !== "simple";

  if (sendsOutline) {
    (outline?.modules ?? []).forEach((module) => {
      (module.lessons ?? []).forEach((lesson) => {
        if (lesson.type !== "text" && lesson.file instanceof File) {
          files.push(lesson.file);
        }
      });
    });
  }

  return files;
};

/**
 * Runs a save of the draft inside an upload session, so the review screen can
 * show how far its files have got. The file list is taken before `run` starts,
 * so the percentage is out of the full total from the first byte.
 */
export const runWithDraftUploadProgress = async <T>(
  draft: { isEditMode: boolean; selectedType: string },
  run: () => Promise<T>,
) => {
  const sessionId = startUploadSession(collectDraftUploadFiles(draft));

  try {
    return await run();
  } finally {
    endUploadSession(sessionId);
  }
};

export const getCreatedSpoilId = (response: any) =>
  response?.data?.id ?? response?.data?.spoil_id ?? response?.data?.data?.id ?? null;

export const clearPersistedAdvancedDraft = () => {
  try {
    if (typeof window !== "undefined") {
      localStorage.removeItem("advanced-spoil-draft");
      sessionStorage.removeItem("advanced-spoil-draft");
    }
  } catch {
    // ignore storage errors
  }
};

export const resetDraftProgress = () => {
  try {
    useCreateSpoilStore.getState().resetDraft?.();
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("advanced-spoil-step");
    }
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Failed to clear draft storage:", error);
  }
};

export const validateDraftQuizzes = () => {
  const errors: string[] = [];

  try {
    const basics = useCreateSpoilStore.getState().basics ?? {};
    const outline = useCreateSpoilStore.getState().outline ?? { modules: [] };

    const checkQuiz = (quiz: any, label: string) => {
      if (!quiz) return;

      const questionCount = Array.isArray(quiz.questions)
        ? quiz.questions.length
        : (quiz.overview?.numberOfQuestions ? Number(quiz.overview.numberOfQuestions) : 0);
      const timeLimit = quiz.overview?.timeLimit ?? quiz.time_limit ?? null;

      if (!questionCount || questionCount <= 0) {
        errors.push(`${label}: add at least one question`);
      }
      if (!timeLimit) {
        errors.push(`${label}: time limit is required`);
      }
    };

    checkQuiz((basics as any).preQuiz, "Pre-spoil quiz");
    checkQuiz((basics as any).postQuiz, "Post-spoil quiz");

    (outline.modules || []).forEach((module: any, index: number) => {
      if (module.quiz) {
        checkQuiz(module.quiz, `Module ${index + 1} quiz`);
      }
    });
  } catch {
    // ignore validation lookup failures
  }

  if (errors.length > 0) {
    toast.error(errors.join("; "));
    return false;
  }

  return true;
};

export const buildQuizCallbacks = (onStepFailed?: ReportCreationFailure) => ({
  // Passed straight through so the module/lesson steps report failures too.
  onStepFailed,

  onSpoilCreated: async (spoilId: number | string) => {
    try {
      const basics = useCreateSpoilStore.getState().basics ?? {};
      const preQuiz = (basics as any).preQuiz;
      const postQuiz = (basics as any).postQuiz;

      try {
        await createQuizAndQuestions(preQuiz, { type: "pre", spoilId, onStepFailed });
      } catch {
        // reported through onStepFailed; keep going with the post quiz
      }

      try {
        await createQuizAndQuestions(postQuiz, { type: "post", spoilId, onStepFailed });
      } catch {
        // reported through onStepFailed
      }
    } catch {
      // ignore callback failures
    }
  },

  onModuleCreated: async (moduleId: number | string, moduleRes?: any, originalModule?: any) => {
    try {
      const outline = useCreateSpoilStore.getState().outline ?? { modules: [] };
      const localModuleId = originalModule?.id ?? null;
      let quizConfig: any = null;

      if (localModuleId) {
        const localModule = (outline.modules || []).find(
          (module: any) => String(module.id) === String(localModuleId),
        );
        if (localModule && (localModule as any).quiz) {
          quizConfig = (localModule as any).quiz;
        }
      }

      if (!quizConfig) {
        return;
      }

      try {
        await createQuizAndQuestions(quizConfig, {
          type: "module",
          moduleId,
          moduleRes,
          label: originalModule?.title
            ? `Quiz for "${originalModule.title}"`
            : "Module quiz",
          onStepFailed,
        });
      } catch {
        // reported through onStepFailed
      }
    } catch {
      // ignore callback failures
    }
  },
});

export const syncOutlineChanges = async ({
  spoilId,
  currentOutline,
  initialOutline,
  createModuleHandler,
  createLessonHandler,
  updateModuleHandler,
  updateLessonHandler,
  deleteModuleHandler,
  deleteLessonHandler,
}: {
  spoilId: number | string;
  currentOutline: OutlineData;
  initialOutline: OutlineData;
  createModuleHandler: (payload: {
    title: string;
    description?: string;
    spoil_id: number | string;
  }) => Promise<any>;
  createLessonHandler: (
    moduleId: number | string,
    lessons: {
      title: string;
      type: string;
      content?: string;
      file?: File | null;
      description?: string;
    }[],
  ) => Promise<any>;
  updateModuleHandler: (payload: {
    moduleId: number | string;
    title: string;
    description?: string;
  }) => Promise<any>;
  updateLessonHandler: (payload: {
    lessonId: number | string;
    title: string;
    type: string;
    content?: string;
    file?: File | null;
    description?: string;
  }) => Promise<any>;
  deleteModuleHandler: (id: number | string) => Promise<any>;
  deleteLessonHandler: (id: number | string) => Promise<any>;
}) => {
  const initialModules = new Map(
    initialOutline.modules.map((module) => [String(module.id), module]),
  );
  const currentModules = new Map(
    currentOutline.modules.map((module) => [String(module.id), module]),
  );

  for (const [moduleId, module] of initialModules.entries()) {
    if (!currentModules.has(moduleId) && isServerEntityId(moduleId)) {
      await deleteModuleHandler(moduleId);
    } else if (currentModules.has(moduleId)) {
      const currentModule = currentModules.get(moduleId)!;
      const initialLessons = new Map(
        module.lessons.map((lesson) => [String(lesson.id), lesson]),
      );
      const currentLessons = new Map(
        currentModule.lessons.map((lesson) => [String(lesson.id), lesson]),
      );

      for (const [lessonId] of initialLessons.entries()) {
        if (!currentLessons.has(lessonId) && isServerEntityId(lessonId)) {
          await deleteLessonHandler(lessonId);
        }
      }
    }
  }

  for (const currentModule of currentOutline.modules) {
    if (isServerEntityId(currentModule.id)) {
      await updateModuleHandler({
        moduleId: currentModule.id,
        title: currentModule.title,
        description: currentModule.description,
      });

      for (const lesson of currentModule.lessons) {
        if (isServerEntityId(lesson.id)) {
          await updateLessonHandler(getLessonUpdatePayload(lesson));
        } else {
          await createLessonHandler(currentModule.id, [
            {
              title: lesson.title,
              type: lesson.type,
              content: lesson.type === "text" ? lesson.content : undefined,
              file: lesson.file instanceof File ? lesson.file : null,
              description: lesson.description ?? "",
            },
          ]);
        }
      }

      continue;
    }

    const moduleRes = await createModuleHandler({
      title: currentModule.title,
      description: currentModule.description,
      spoil_id: spoilId,
    });
    const createdModuleId =
      moduleRes?.data?.id ??
      moduleRes?.data?.module_id ??
      moduleRes?.data?.data?.id ??
      null;

    if (createdModuleId && currentModule.lessons.length > 0) {
      await createLessonHandler(
        createdModuleId,
        currentModule.lessons.map((lesson) => ({
          title: lesson.title,
          type: lesson.type,
          content: lesson.type === "text" ? lesson.content : undefined,
          file: lesson.file instanceof File ? lesson.file : null,
          description: lesson.description ?? "",
        })),
      );
    }
  }
};
