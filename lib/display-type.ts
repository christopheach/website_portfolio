/**
 * Letter widths of Sofia Sans Extra Condensed Black, in thousandths of the font size.
 * Lets the server size a title that fills the page width exactly, without measuring it in the browser.
 */
const WIDTHS: Record<string, number> = {};
const add = (width: number, letters: string) => {
  for (const letter of letters) WIDTHS[letter] = width;
};
add(463, "AÀÂÄ"); add(440, "B"); add(468, "CÇ"); add(469, "D"); add(395, "EÉÈÊË"); add(389, "F"); add(473, "G&");
add(480, "H"); add(216, "IÎÏJ"); add(462, "K"); add(361, "L"); add(582, "M"); add(481, "N"); add(472, "OÔÖQUÙÛÜ");
add(421, "P"); add(452, "R"); add(408, "S"); add(404, "TZ"); add(464, "V"); add(645, "W"); add(446, "XYŸ");
add(635, "Œ"); add(620, "Æ"); add(439, "09"); add(383, "1"); add(398, "2"); add(411, "3"); add(455, "4"); add(417, "5");
add(438, "6"); add(409, "7"); add(442, "8"); add(126, " \u00a0"); add(247, "."); add(269, ",’"); add(257, ";");
add(237, ":"); add(242, "!"); add(381, "?_"); add(187, "'"); add(372, '"'); add(444, "«»"); add(343, "-"); add(518, "–");
add(613, "—"); add(664, "@"); add(331, "/"); add(420, "+"); add(218, "()");

/** Width of `text` in capitals, set at `size`. */
export function displayWidth(text: string, size: number) {
  const units = [...text.toUpperCase()].reduce((sum, letter) => sum + (WIDTHS[letter] ?? 450), 0);
  return (units / 1000) * size;
}
