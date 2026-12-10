/**
 * Stock photos from Unsplash (free to use under the Unsplash License, https://unsplash.com/license).
 * Used for the hero and for demo products/categories until real product photos are uploaded.
 */
export const unsplash = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=75`;

export const HERO_PHOTO = unsplash("photo-1534097575056-ddba81f714c8");
export const HERO_SIDE_PHOTOS = [
  unsplash("photo-1616432043562-3671ea2e5242"),
  unsplash("photo-1580901369227-308f6f40bdeb"),
];

export const CATEGORY_PHOTOS: Record<string, string> = {
  howo: unsplash("photo-1616432043562-3671ea2e5242"),
  nord: unsplash("photo-1592838064575-70ed626d3a0e"),
  foton: unsplash("photo-1591768793355-74d04bb6608f"),
  chirguul: unsplash("photo-1695222833131-54ee679ae8e5"),
  excavator: unsplash("photo-1580901369227-308f6f40bdeb"),
  grader: unsplash("photo-1649034872337-feaa751786ae"),
  kovsh: unsplash("photo-1630288214032-2c4cc2c080ca"),
  roller: unsplash("photo-1642927778267-4e8b787b325a"),
  bulldozer: unsplash("photo-1781039736701-fa37dc863aa6"),
  engine: unsplash("photo-1486262715619-67b85e0b08d3"),
  tires: unsplash("photo-1527266258038-6ae3e089a609"),
  battery: unsplash("photo-1765211003026-f7666ea3a948"),
  "oil-lubricants": unsplash("photo-1487754180451-c456f719a1fc"),
  filters: unsplash("photo-1777118947168-b6e806cb80cf"),
  accessories: unsplash("photo-1613984183177-5afc9f80716a"),
};

export const PRODUCT_PHOTOS: Record<string, string> = {
  "HW-BRK-001": unsplash("photo-1537462715879-360eeb61a0ad"),
  "HW-CLT-430": unsplash("photo-1538944017952-1cf2e60868b1"),
  "HW-CAB-210": unsplash("photo-1764869427688-3e97480f4b82"),
  "ND-HL-R01": unsplash("photo-1556448851-9359658faa54"),
  "FT-WP-110": unsplash("photo-1779263569890-ce0389630b10"),
  "CH-BRG-330": unsplash("photo-1767884162326-54d3e26d444a"),
  "EX-TTH-200": unsplash("photo-1768085091650-e8e89ef57b76"),
  "EX-SEAL-220": unsplash("photo-1758873263491-f3969d8c6fda"),
  "GR-BLD-07": unsplash("photo-1649034872337-feaa751786ae"),
  "KV-EDG-22": unsplash("photo-1575642975010-983c53b3eeb9"),
  "RL-VBR-140": unsplash("photo-1625011165987-9874f85ed5cb"),
  "BD-TRK-16": unsplash("photo-1788058032045-ec3c978f6719"),
  "EN-PST-615": unsplash("photo-1767340078222-98633f3ffd27"),
  "EN-TRB-6CT": unsplash("photo-1779263569870-e7a0fbc25686"),
  "TR-1200R20": unsplash("photo-1506022991996-a56ff643eade"),
  "TR-31580": unsplash("photo-1571335746824-742511d49bce"),
  "BT-200AH": unsplash("photo-1676337167629-d896b3ed5724"),
  "OL-RIM-20": unsplash("photo-1635437536607-b8572f443763"),
  "OL-XHP-18": unsplash("photo-1567016958860-87d898933af1"),
  "FL-FS1000": unsplash("photo-1763679112092-053a6eadd72f"),
  "FL-OIL-005": unsplash("photo-1777118947168-b6e806cb80cf"),
  "FL-AIR-2841": unsplash("photo-1562095946-82a430b62cf4"),
  "AC-LED-02": unsplash("photo-1556448851-9359658faa54"),
  "AC-SEAT-01": unsplash("photo-1613984183177-5afc9f80716a"),
};
