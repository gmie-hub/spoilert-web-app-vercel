/** When a scheduled assessment goes live, in the creator's own timezone. */
export interface Premiere {
  /** yyyy-mm-dd, as a date input gives it. */
  date: string;
  /** HH:mm (24 hour), as a time input gives it. */
  time: string;
}

export interface PublishResult {
  /** Where anyone can open a public assessment. Null when none was given. */
  link: string | null;
}

// The one place the assessment is published or scheduled from. Pass a premiere
// to schedule it; leave it out to publish straight away.
//
// The app has no assessment endpoint yet, so nothing is sent: publishing only
// carries on to the confirmation, and there is no link to share. When the
// endpoint exists, read the draft from `useCreateAssessmentStore.getState()`,
// send it here with the premiere and return the link the response gives. When
// the draft's `editingId` is set the assessment already exists, so update that
// one instead of creating another. Throw if it fails; the Review step shows the
// error and stays where it is.
export const publishAssessment = async (
  premiere?: Premiere,
): Promise<PublishResult> => {
  void premiere;

  return { link: null };
};
