import { z } from "zod";
import { txKey } from "./txKey";

/** Rules of the Android waiting list: a valid e-mail and at least one wish (testing, announcement, or both). */
export const androidSignupSchema = z
  .object({
    email: z.string().trim().toLowerCase().email(txKey("Saisissez une adresse e-mail valide.")).max(255, txKey("Saisissez une adresse e-mail valide.")),
    phoneModel: z.string().trim().max(100).optional().transform((v) => v || null),
    wantsTesting: z.boolean(),
    wantsAnnouncement: z.boolean(),
  })
  .refine((v) => v.wantsTesting || v.wantsAnnouncement, {
    message: txKey("Choisissez au moins une option."),
    path: ["wantsAnnouncement"],
  });

export type AndroidSignupInput = z.infer<typeof androidSignupSchema>;
