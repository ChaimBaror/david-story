"use client";

import { useUiLang } from "@/lib/i18n/UiLang";

/**
 * Privacy page in English (default) and Hebrew. Plain, conservative
 * wording matching how the site actually works: no accounts, no ads,
 * preferences and reading history stay in the browser only.
 */
export function PrivacyClient() {
  const { uiLang } = useUiLang();
  const he = uiLang === "he";

  return (
    <article
      dir={he ? "rtl" : "ltr"}
      lang={he ? "he" : "en"}
      className="mx-auto max-w-2xl space-y-5 leading-relaxed text-stone-700"
    >
      <h1 className="text-3xl font-extrabold text-stone-800">
        {he ? "פרטיות" : "Privacy"}
      </h1>
      <p className="text-sm text-stone-500">
        {he ? "עודכן: 31 בדצמבר 2026" : "Last updated: December 31, 2026"}
      </p>

      {he ? (
        <>
          <p>
            סיפורי דוד הוא אתר סיפורים ללימוד שפות לילדים ולמבוגרים. אנחנו
            אוספים כמה שפחות מידע — בעצם כמעט כלום.
          </p>
          <h2 className="text-xl font-bold text-stone-800">מה לא נאסף</h2>
          <ul className="list-disc space-y-1 ps-5">
            <li>אין חשבונות, אין הרשמה, ואין בקשה לשם, אימייל או גיל.</li>
            <li>אין פרסומות ואין מעקב פרסומי.</li>
            <li>לא מוכרים ולא משתפים מידע אישי עם צדדים שלישיים.</li>
          </ul>
          <h2 className="text-xl font-bold text-stone-800">
            מה נשמר במכשיר שלכם בלבד
          </h2>
          <p>
            בחירת השפה, ההגדרות, הסיפורים שקראתם וההעדפות שהאתר לומד מהקריאה
            נשמרים בדפדפן שלכם (localStorage) ולא נשלחים לשרת שלנו. אפשר למחוק
            אותם בכל עת מהגדרות הדפדפן או מהגדרות האתר.
          </p>
          <h2 className="text-xl font-bold text-stone-800">ילדים</h2>
          <p>
            האתר מיועד לקריאה משפחתית. אנחנו לא אוספים ביודעין מידע אישי
            מילדים מתחת לגיל 13. אם הורה סבור שמידע כזה נאסף, נשמח למחוק אותו
            — פנו אלינו דרך מפעיל האתר.
          </p>
          <h2 className="text-xl font-bold text-stone-800">שירותים חיצוניים</h2>
          <p>
            האתר מתארח אצל ספקי אחסון ו־CDN סטנדרטיים, ששומרים יומני שרת
            רגילים (כמו כתובת IP) לצורכי אבטחה ותפעול. סיפורי שותף נטענים
            מהאתר המקורי, הסיפור שלי, עם קרדיט ליוצר.
          </p>
        </>
      ) : (
        <>
          <p>
            Uncle David&apos;s Stories is a story site for learning languages,
            for children and adults. We collect as little information as
            possible — almost none.
          </p>
          <h2 className="text-xl font-bold text-stone-800">
            What we do not collect
          </h2>
          <ul className="list-disc space-y-1 ps-5">
            <li>
              No accounts, no sign-up, and we never ask for a name, email, or
              age.
            </li>
            <li>No advertising and no advertising trackers.</li>
            <li>We do not sell or share personal information.</li>
          </ul>
          <h2 className="text-xl font-bold text-stone-800">
            What stays on your device only
          </h2>
          <p>
            Your language choice, settings, stories you have read, and the
            preferences the site learns from reading are stored in your
            browser (localStorage) and are not sent to our server. You can
            clear them at any time in your browser settings or the site
            settings.
          </p>
          <h2 className="text-xl font-bold text-stone-800">Children</h2>
          <p>
            This site is made for family reading. We do not knowingly collect
            personal information from children under 13. If a parent believes
            such information was collected, we will gladly delete it — please
            contact the site operator.
          </p>
          <h2 className="text-xl font-bold text-stone-800">Outside services</h2>
          <p>
            The site is hosted with standard hosting and CDN providers, which
            keep ordinary server logs (such as IP addresses) for security and
            operations. Partner stories load from the original site, My Story
            (הסיפור שלי), with credit to their creator.
          </p>
        </>
      )}
    </article>
  );
}
