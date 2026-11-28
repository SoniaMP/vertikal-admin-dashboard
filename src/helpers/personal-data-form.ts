const PERSONAL_DATA_FIELDS = [
  "firstName",
  "lastName",
  "email",
  "phone",
  "dni",
  "dateOfBirth",
  "sex",
  "address",
  "city",
  "postalCode",
  "province",
] as const;

type PersonalDataForm = Record<
  (typeof PERSONAL_DATA_FIELDS)[number],
  FormDataEntryValue | null
>;

/**
 * Every personal-data field of an admin form, read in one place.
 *
 * Each action used to list the fields by hand, and `updateMembership` left
 * `sex` out of its list while still validating against a schema that requires
 * it — so no edit could ever be saved. Reading the list from one array means a
 * forgotten field cannot happen again.
 */
export function readPersonalData(formData: FormData): PersonalDataForm {
  const entries = PERSONAL_DATA_FIELDS.map(
    (field) => [field, formData.get(field)] as const,
  );
  return Object.fromEntries(entries) as PersonalDataForm;
}
