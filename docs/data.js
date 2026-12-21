/*
 * Test data: made-up check-ins for one persona, "Niks".
 *
 * Each record is what Wysa's privacy policy says reaches the report
 * pipeline: the session-start mood smiley (1 = lowest, 5 = highest),
 * topic and feeling keywords, and tools used. No chat text, no name.
 * `risk` stands in for Wysa's existing risk-language / SOS flag.
 */
(function (root) {
  const sessions = [
    // October: a light month, mostly about work
    { date: "2026-10-12", mood: 2, topics: ["work deadlines"], feelings: ["stressed"], tools: ["Plan Your Day"] },
    { date: "2026-10-15", mood: 3, topics: ["sleep"], feelings: ["tired"], tools: [] },
    { date: "2026-10-20", mood: 2, topics: ["work deadlines"], feelings: ["anxious", "stressed"], tools: ["Grounding"] },
    { date: "2026-10-26", mood: 3, topics: ["work deadlines"], feelings: ["overwhelmed"], tools: ["Plan Your Day"] },
    { date: "2026-10-29", mood: 3, topics: ["friends"], feelings: ["okay"], tools: [] },

    // 2 to 8 Nov: heavy start to the month
    { date: "2026-11-02", mood: 2, topics: ["work deadlines"], feelings: ["overwhelmed", "anxious"], tools: ["Plan Your Day"] },
    { date: "2026-11-04", mood: 2, topics: ["work deadlines", "sleep"], feelings: ["stuck", "tired"], tools: ["Getting Going"] },
    { date: "2026-11-06", mood: 3, topics: ["sleep"], feelings: ["anxious"], tools: ["Grounding"] },
    { date: "2026-11-08", mood: 2, topics: ["work deadlines"], feelings: ["overwhelmed"], tools: [] },

    // 9 to 15 Nov
    { date: "2026-11-09", mood: 3, topics: ["work deadlines"], feelings: ["stressed"], tools: ["Plan Your Day"] },
    { date: "2026-11-11", mood: 3, topics: ["sleep"], feelings: ["tired", "restless"], tools: ["Grounding"] },
    { date: "2026-11-14", mood: 4, topics: ["friends"], feelings: ["relieved"], tools: [] },

    // 16 to 22 Nov
    { date: "2026-11-16", mood: 3, topics: ["work deadlines"], feelings: ["stressed", "anxious"], tools: ["Plan Your Day"] },
    { date: "2026-11-18", mood: 4, topics: ["work deadlines"], feelings: ["focused"], tools: ["Getting Going"] },
    { date: "2026-11-20", mood: 2, topics: ["family"], feelings: ["frustrated", "guilty"], tools: ["Learning to say 'NO'"] },
    { date: "2026-11-22", mood: 4, topics: ["friends"], feelings: ["calm"], tools: [] },

    // 23 to 29 Nov: a crisis week (one risk flag on the 25th)
    { date: "2026-11-23", mood: 3, topics: ["work deadlines"], feelings: ["stressed"], tools: ["Plan Your Day"] },
    { date: "2026-11-25", mood: 1, topics: ["family conflict"], feelings: ["hopeless", "alone"], tools: ["Grounding"], risk: true },
    { date: "2026-11-26", mood: 2, topics: ["family conflict"], feelings: ["low", "drained"], tools: ["Grounding"] },
    { date: "2026-11-28", mood: 3, topics: ["family"], feelings: ["tired", "calmer"], tools: ["Getting Going"] },

    // 30 Nov to 6 Dec: an okay week
    { date: "2026-11-30", mood: 4, topics: ["work deadlines"], feelings: ["focused", "hopeful"], tools: ["Plan Your Day"] },
    { date: "2026-12-02", mood: 3, topics: ["sleep"], feelings: ["tired"], tools: ["Grounding"] },
    { date: "2026-12-04", mood: 4, topics: ["friends"], feelings: ["happy", "relieved"], tools: [] },
    { date: "2026-12-06", mood: 4, topics: ["work deadlines"], feelings: ["calm"], tools: ["Plan Your Day"] },

    // 7 to 13 Dec: a heavy week, no risk flag
    { date: "2026-12-07", mood: 2, topics: ["family"], feelings: ["anxious", "low"], tools: ["Grounding"] },
    { date: "2026-12-09", mood: 2, topics: ["family"], feelings: ["drained"], tools: ["Grounding"] },
    { date: "2026-12-12", mood: 2, topics: ["family", "sleep"], feelings: ["low", "tired"], tools: ["Getting Going"] },

    // 14 to 20 Dec: an okay week
    { date: "2026-12-14", mood: 4, topics: ["work deadlines"], feelings: ["stressed", "hopeful"], tools: ["Plan Your Day"] },
    { date: "2026-12-16", mood: 3, topics: ["sleep"], feelings: ["tired"], tools: ["Grounding"] },
    { date: "2026-12-17", mood: 4, topics: ["work deadlines"], feelings: ["focused"], tools: ["Plan Your Day"] },
    { date: "2026-12-19", mood: 2, topics: ["family"], feelings: ["anxious"], tools: ["Learning to say 'NO'"] },
    { date: "2026-12-20", mood: 4, topics: ["friends"], feelings: ["relieved", "calm"], tools: [] },

    // 21 Dec (today, Monday): the week in progress
    { date: "2026-12-21", mood: 3, topics: ["work deadlines"], feelings: ["stressed"], tools: ["Plan Your Day"] },
  ];

  // Notes the user wrote to "next-month you". Stored on the device,
  // shown back to the user only; never sent to the LLM.
  const notes = {
    // When writing a note, the user can tag the tool it is about.
    "2026-10": { text: "Keep planning Mondays.", tool: "Plan Your Day", weekday: 1 },
  };

  const data = { nickname: "Niks", today: "2026-12-21", sessions, notes };
  root.WysaData = data;
  if (typeof module !== "undefined") module.exports = data;
})(typeof window !== "undefined" ? window : globalThis);
