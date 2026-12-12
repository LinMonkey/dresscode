import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "phone-input",
  title: "Phone input",
  description:
    "A phone number input for shadcn/ui: a searchable country picker with SVG flags inside the field, formatting as you type and an E.164 value, with libphonenumber-js. Pasting an international number picks its country, and the field reports whether the length is right for that country. 7 real examples: a sign-up form, a length check, a text-message sign-in with InputOTP, the country from the browser's language, three countries in German, a flag-only field and numbers formatted for display.",
  keywords: ["shadcn phone input", "shadcn phone number input", "react phone number input", "international phone input", "phone input with country code"],
  seo: { heading: "Shadcn Phone Input", title: "Shadcn Phone Number Input" },
  variants: [
    {
      id: "signup",
      title: "Sign-up form",
      description: 'The number posts as E.164 under name="phone". Paste "+44 20 7946 0958" and the country switches to the United Kingdom.',
      height: 520,
      narrowHeight: 460,
    },
    {
      id: "validation",
      title: "Check the length",
      description: "Too short, too long or the wrong length for the chosen country, said under the field after the first blur.",
      height: 360,
    },
    {
      id: "sms",
      title: "Text-message sign-in",
      description: "Send code waits for a complete number, then the six digits go into the shadcn InputOTP.",
      height: 380,
    },
    {
      id: "locale",
      title: "Country from the browser",
      description: "The browser's language picks the starting country: en-GB is the United Kingdom, a bare de is Germany.",
      height: 360,
    },
    {
      id: "countries",
      title: "Three countries, in German",
      description: "countries limits the picker to where a shop delivers, and labels gives the names in German from Intl.DisplayNames.",
      height: 400,
    },
    {
      id: "compact",
      title: "Flag only",
      description: "compact drops the calling code from the button, so the number and a button share a narrow row.",
      height: 340,
      narrowHeight: 380,
    },
    {
      id: "display",
      title: "Formatted for display",
      description: "Stored E.164 numbers shown the local way, internationally or as E.164, each with its flag and a tel: link.",
      height: 420,
      narrowHeight: 520,
    },
  ],
  usage: {
    notes: [
      'PhoneInput is the whole field. value and onValueChange (or defaultValue) hold an E.164 string such as "+14155550132", and onValueChange also gets details: the country, the text as shown and a status. country and onCountryChange control the picker, defaultCountry sets where it starts (US unless you say), and the other props go to the tel input, so id, onBlur and aria-describedby work as on an Input. With name, a hidden input posts the E.164 value with the form.',
      'status is "complete" when the number has a possible length for its country, otherwise "empty", "too-short", "too-long" or "wrong-length"; put your own message in a FieldError. countries limits the picker, labels gives country names in another language, searchPlaceholder translates the search box and compact shows only the flag. CountryFlag draws one flag on its own.',
      "It installs two packages: libphonenumber-js for formatting and the length check, and country-flag-icons for the flags. The flags load in a chunk of their own after the field is on screen.",
    ],
    code: `import { PhoneInput } from "@/components/ui/phone-input"
import { Label } from "@/components/ui/label"

const [phone, setPhone] = useState("")

<Label htmlFor="phone">Phone</Label>
<PhoneInput id="phone" value={phone} onValueChange={setPhone} defaultCountry="GB" />

// In a form: posts "+442079460958" as "phone"
<PhoneInput name="phone" onValueChange={(value, { status }) => setReady(status === "complete")} />`,
  },
  a11y: [
    'The number field is an input of type="tel", labelled by your Label (pass id), with autocomplete="tel" so browsers can fill in a saved number and inputmode="tel" for the phone keypad.',
    'The country button comes before the field in the Tab order and is named with the country and its code, such as "Country: United Kingdom, +44". With compact, where only the flag shows, that name is how screen readers hear the country.',
    "The picker is Base UI's Combobox: type to filter by country name, two-letter code or calling code, ArrowDown and ArrowUp move, Enter picks and Escape closes it and returns to the button. After a pick, focus goes to the number field.",
    "Flags are decorative and hidden from screen readers; the country is always in text or in the button's name.",
    "Spaces, brackets and dashes appear as you type, and the caret stays after the same digit. Backspace next to one of them deletes the digit before it.",
    "The field doesn't print messages itself. It reports a status; put the message in a FieldError, link it with aria-describedby and set aria-invalid, as the length check example does.",
  ],
  faq: [
    {
      q: "Does shadcn/ui have a phone input?",
      a: "No. shadcn/ui has Input, InputGroup and Combobox but no phone field. This one is built from those three and installs into components/ui/phone-input.tsx with its two packages, libphonenumber-js and country-flag-icons. It reads only the theme's variables, so it wears whatever theme you use.",
    },
    {
      q: "What does the validation check?",
      a: "The length. It uses libphonenumber-js with its min metadata, which, as the library's documentation says, checks that a number has a possible length for its country but doesn't check the digits against the country's number ranges. Where a country has numbers of several lengths, such as the United Kingdom, a number missing a digit or two can still pass. For a stricter check, import from libphonenumber-js/max instead and call isValid() on the parsed number. Neither can tell whether a number is in service; sending a code, as the text-message example does, is the way to know.",
    },
    {
      q: "How much does it add to my bundle?",
      a: "Measured with esbuild, minified and gzipped: the parts of libphonenumber-js the field uses, with min metadata, come to about 37 KB, and all 245 flags to about 49 KB. The flags are fetched in a separate chunk after the field is on screen, with a plain swatch in their place until then. The max metadata would add about 20 KB.",
    },
    {
      q: "Why SVG flags and not emoji?",
      a: "Windows doesn't draw flag emoji; it shows the two letters instead, like DE for Germany. SVG flags look the same on every system. They come from the country-flag-icons package, which is MIT-licensed.",
    },
    {
      q: "What value does it give me?",
      a: 'E.164: a plus, the calling code and the number, with no spaces, like "+14155550132". It is the format SMS services and most databases expect, and it stays the same however the person typed it. To show a stored number, format it back with parsePhoneNumberFromString(value).formatNational() or formatInternational(), as the display example does.',
    },
    {
      q: "Can it start in the visitor's country?",
      a: "The field can't know the country by itself, so pass defaultCountry or country from something you have: the browser's language, as the example on this page does, a shipping address, or a country your server reads from the request.",
    },
  ],
}

export default meta
