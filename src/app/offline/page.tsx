export const metadata = { title: "Offline — Uncle David's Stories" };

/** Shown by the service worker when a navigation has no network and no cache. */
export default function OfflinePage() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <div className="text-6xl" aria-hidden="true">📖</div>
      <h1 className="mt-4 text-2xl font-extrabold text-stone-800">
        You are offline / אין חיבור לרשת
      </h1>
      <p className="mt-2 text-stone-600">
        Stories you already opened may still work. Reconnect and try again.
        <br />
        סיפורים שכבר פתחתם עשויים לעבוד. התחברו לרשת ונסו שוב.
      </p>
    </div>
  );
}
