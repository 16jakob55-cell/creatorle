import Sheet from "./Sheet";

// Anleitung als Fenster; öffnet sich beim ersten Besuch automatisch.
export default function HelpSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet title="So funktioniert's" onClose={onClose}>
      <ol class="help">
        <li>Tippe einen Namen ins Suchfeld und wähle einen Creator aus.</li>
        <li>Grün heißt gleich, Gelb heißt teilweise oder knapp daneben, Grau heißt anders.</li>
        <li>Ein Pfeil zeigt bei Jahrgang und Reichweite, ob das Gesuchte höher (⬆️) oder niedriger (⬇️) liegt.</li>
        <li>Du hast 8 Versuche. Teile dein Ergebnis, ohne den Namen zu verraten.</li>
      </ol>
      <p class="hint">Beispiel: ⬆️ beim Jahrgang heißt, der gesuchte Creator ist jünger als dein Tipp.</p>
      <p class="hint">Reichweiten-Stufen: unter 500k, 500k–1M, 1M–3M, 3M–10M, über 10M Follower auf der Hauptplattform.</p>
      <p class="hint"><a href="/anleitung">Ausführlich auf der Anleitungsseite</a> · <a href="/faq">FAQ</a></p>
    </Sheet>
  );
}
