import { z } from "zod";

export const loginSchema = z.object({
    email: z.string()
        .trim()
        .toLowerCase()
        .email()
        .max(254),

    password: z.string()
        .min(1, "Password is required"),
});

// ISO 3166-1 alpha-2 codes shared by the country selector and server validator.
export const countryCodes = (
    "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ " +
    "CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR " +
    "GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP " +
    "KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ " +
    "NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW " +
    "SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ " +
    "UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW"
).split(" ");

export const accountSchema = loginSchema.pick({ email: true }).extend({
    firstName: z.string()
        .trim()
        .min(1, "First name is required")
        .max(191),

    lastName: z.string()
        .trim()
        .max(191)
        .transform(value => value || null),

});

export const tenantSchema = z.object({
    tenantName: z.string().trim().min(1, "Enter a workspace name").max(191),
    tenantEmail: loginSchema.shape.email.or(z.string().trim().length(0)).transform(value => value || null),
    countryCode: z.string().trim().toUpperCase()
        .refine(code => countryCodes.includes(code), "Select a country or region"),
    website: z.string().trim().max(512)
        .pipe(z.url({ protocol: /^https?$/, hostname: z.regexes.domain }).or(z.literal("")))
        .transform(value => value || null),
});

export const securitySchema = z.object({
    password: z.string()
        .min(15, "Use at least 15 characters")
        .refine(value => value.trim().length > 0, "Enter a password")
        .max(128),

    passwordConfirmation: z.string().max(128),

}).refine(
    data => data.password === data.passwordConfirmation,
    {
        path: ["passwordConfirmation"],
        message: "Passwords do not match",
    },
);

export const signupSchema = securitySchema.safeExtend({
    ...accountSchema.shape,
    ...tenantSchema.shape,
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
