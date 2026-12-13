import { describe, expect, it } from "vitest";
import {
  PLANNED_SUBJECTS,
  SUBJECTS,
  loadSubjectBundle,
} from "@/data/subjects";
import { SUBJECT_STORAGE_KEYS, type SubjectBundle, type SubjectId } from "@/types/study";

function collectBrokenDiagramRefs(bundle: SubjectBundle): string[] {
  const valid = new Set(Object.keys(bundle.diagrams ?? {}));
  const broken: string[] = [];

  const check = (source: string, id: string | undefined) => {
    if (!id) return;
    if (!valid.has(id)) broken.push(`${source} -> ${id}`);
  };

  for (const lesson of bundle.lessons ?? []) {
    check(`lesson:${lesson.id}`, lesson.diagram);
    for (const sec of lesson.sections ?? []) {
      for (const blk of sec.blocks ?? []) {
        if (blk.type === "diagram") {
          check(`lesson-block:${lesson.id}`, blk.id);
        }
      }
    }
  }

  for (const lab of bundle.labs ?? []) {
    check(`lab:${lab.id}`, lab.diagram);
  }

  for (const q of bundle.mcq ?? []) {
    check(`mcq:${q.id}`, q.diagram);
  }

  for (const [ctxId, ctx] of Object.entries(bundle.contexts ?? {})) {
    check(`context:${ctxId}`, ctx.diagram);
  }

  for (const exam of bundle.practicalExams ?? []) {
    check(`exam:${exam.id}`, exam.diagram);
  }

  for (const fc of bundle.flashcards ?? []) {
    check(`flashcard:${fc.id}`, fc.diagram);
  }

  for (const we of bundle.handbook?.workedExamples ?? []) {
    check(`worked-example:${we.id}`, we.diagram);
  }

  return broken;
}

describe("UniTU v2 subject registry & data integrity", () => {
  it("exports exact 5 ready subjects with v1 localStorage keys and 4 planned subjects", () => {
    expect(SUBJECTS.map((s) => s.id)).toEqual([
      "ct175",
      "ct176",
      "tn012",
      "ct190",
      "ml018",
    ]);

    for (const s of SUBJECTS) {
      expect(s.status).toBe("ready");
      expect(s.storageKey).toBe(SUBJECT_STORAGE_KEYS[s.id]);
      expect(s.capabilities.length).toBeGreaterThan(0);
    }

    expect(PLANNED_SUBJECTS).toHaveLength(4);
    expect(PLANNED_SUBJECTS.map((s) => s.id)).toEqual([
      "triet-hoc",
      "ktct",
      "tthcm",
      "lsd",
    ]);
    for (const p of PLANNED_SUBJECTS) {
      expect(p.status).toBe("planned");
    }
  });

  it("loads all 5 subject bundles cleanly and matches SUBJECTS[].stats", async () => {
    for (const cfg of SUBJECTS) {
      const bundle = await loadSubjectBundle(cfg.id);
      expect(bundle.subject.id).toBe(cfg.id);
      expect(bundle.subject.storageKey).toBe(cfg.storageKey);
      expect(bundle.chapters).toHaveLength(cfg.stats.chapters);

      if (cfg.stats.lessons !== undefined) {
        expect(bundle.lessons ?? []).toHaveLength(cfg.stats.lessons);
      }
      if (cfg.stats.labs !== undefined) {
        expect(bundle.labs ?? []).toHaveLength(cfg.stats.labs);
      }
      if (cfg.stats.exercises !== undefined) {
        expect(bundle.exercises ?? []).toHaveLength(cfg.stats.exercises);
      }
      if (cfg.stats.exams !== undefined) {
        expect(bundle.practicalExams ?? []).toHaveLength(cfg.stats.exams);
      }
      expect(bundle.mcq ?? []).toHaveLength(cfg.stats.mcq);
      expect(bundle.flashcards ?? []).toHaveLength(cfg.stats.qa);

      // Verify zero broken diagram references across the entire subject bundle
      expect(collectBrokenDiagramRefs(bundle)).toEqual([]);

      // Verify every diagram entry has valid non-empty SVG markup
      for (const [diagId, diag] of Object.entries(bundle.diagrams ?? {})) {
        expect(diag.title.trim().length, `diagram ${cfg.id}:${diagId} title`).toBeGreaterThan(0);
        expect(diag.svg, `diagram ${cfg.id}:${diagId} svg`).toContain("<svg");
      }

      // Verify every MCQ has valid options and 0-based answer index
      const mcqIds = new Set<string>();
      for (const q of bundle.mcq ?? []) {
        const key = String(q.id);
        expect(mcqIds.has(key), `duplicate mcq id ${cfg.id}:${key}`).toBe(false);
        mcqIds.add(key);
        expect(q.q.trim().length).toBeGreaterThan(0);
        expect(q.options.length).toBeGreaterThanOrEqual(2);
        expect(typeof q.answer).toBe("number");
        expect(q.answer as number).toBeGreaterThanOrEqual(0);
        expect(q.answer as number).toBeLessThan(q.options.length);
      }
    }
  });

  it("preserves exact migrated counts for CT175 and enriches all 25 C lab exercises", async () => {
    const bundle = await loadSubjectBundle("ct175");
    expect(bundle.chapters).toHaveLength(6);
    expect(bundle.lessons).toHaveLength(12);
    expect(Object.keys(bundle.diagrams ?? {})).toHaveLength(14);
    expect(bundle.labs).toHaveLength(6);
    expect(bundle.mcq).toHaveLength(54);
    expect(bundle.flashcards).toHaveLength(41);
    expect(bundle.handbook?.tables).toHaveLength(2);
    expect(bundle.handbook?.templates).toHaveLength(4);
    expect(bundle.handbook?.errata).toHaveLength(14);

    const allExercises = (bundle.labs ?? []).flatMap((lab) => lab.exercises);
    expect(allExercises).toHaveLength(25);

    const expectedIds = [
      "b1-1", "b1-2", "b1-3", "b1-4", "b1-5", "b1-6",
      "b2-0a", "b2-0b", "b2-0c", "b2-1", "b2-2", "b2-3", "b2-4", "b2-5",
      "b3-1", "b3-2", "b3-3", "b3-4",
      "b4-1", "b4-2", "b4-3",
      "b5-1", "b5-2",
      "b6-1", "b6-2",
    ];
    expect(allExercises.map((e) => e.id)).toEqual(expectedIds);

    for (const ex of allExercises) {
      expect(ex.code, `${ex.id} code`).toContain("#include");
      expect(ex.code, `${ex.id} code main`).toContain("int main(");
      expect(ex.starterCode, `${ex.id} starterCode`).toBeTruthy();
      expect(ex.starterCode, `${ex.id} starterCode #include`).toContain("#include");
      expect(ex.starterCode, `${ex.id} starterCode main`).toContain("int main(");
      expect(ex.testCases, `${ex.id} testCases`).toBeDefined();
      expect(ex.testCases!.length, `${ex.id} testCases length`).toBeGreaterThanOrEqual(2);
      expect(ex.testCases!.length, `${ex.id} testCases length`).toBeLessThanOrEqual(4);

      const tcIds = new Set<string>();
      for (const tc of ex.testCases!) {
        expect(tcIds.has(tc.id), `duplicate test case id ${tc.id}`).toBe(false);
        tcIds.add(tc.id);
        expect(tc.name.trim().length).toBeGreaterThan(0);
        expect(tc.expectedStdout?.trim().length, `${tc.id} expectedStdout`).toBeGreaterThan(0);
        expect(
          Boolean(tc.stdin !== undefined || (tc.files && Object.keys(tc.files).length > 0)),
          `${tc.id} must provide stdin or virtual files`,
        ).toBe(true);
      }
    }

    // Verify b1-5 specifically provides virtual file dt1.txt for both playground & test cases
    const b15 = allExercises.find((e) => e.id === "b1-5")!;
    expect(b15.initialFiles?.["dt1.txt"]).toBeTruthy();
    expect(b15.code).toContain('freopen("dt1.txt"');
    for (const tc of b15.testCases!) {
      expect(tc.files?.["dt1.txt"]).toBeTruthy();
    }

    // Verify b1-6 (Thầy Thức Bài 1) provides dothi.txt for both playground & test cases
    const b16 = allExercises.find((e) => e.id === "b1-6")!;
    expect(b16.initialFiles?.["dothi.txt"]).toBeTruthy();
    expect(b16.code).toContain('fopen("dothi.txt"');
    expect(b16.code).toContain("element_at");
    for (const tc of b16.testCases!) {
      expect(tc.files?.["dothi.txt"]).toBeTruthy();
    }

    // Verify b2-0a, b2-0b, b2-0c & updated b2-1
    const b20a = allExercises.find((e) => e.id === "b2-0a")!;
    const b20b = allExercises.find((e) => e.id === "b2-0b")!;
    const b20c = allExercises.find((e) => e.id === "b2-0c")!;
    const b21 = allExercises.find((e) => e.id === "b2-1")!;
    expect(b20a.testCases).toHaveLength(3);
    expect(b20b.testCases).toHaveLength(3);
    expect(b20c.testCases).toHaveLength(3);
    expect(b20c.code).toContain("if (parent[v] == -1) parent[v] = u;");
    expect(b21.code).toContain("parent[u] = -1;");
  });

  it("preserves exact migrated counts & context links for CT176", async () => {
    const bundle = await loadSubjectBundle("ct176");
    expect(bundle.chapters).toHaveLength(6);
    expect(bundle.lessons).toHaveLength(12);
    expect(Object.keys(bundle.diagrams ?? {})).toHaveLength(6);
    expect(bundle.mcq).toHaveLength(79);
    expect(bundle.sets).toHaveLength(2);
    expect(Object.keys(bundle.contexts ?? {})).toHaveLength(2);
    expect(bundle.practicalExams).toHaveLength(4);
    expect(bundle.flashcards).toHaveLength(60);
    expect(bundle.handbook?.errata).toHaveLength(14);

    // Every context reference in CT176 MCQs must exist
    for (const q of bundle.mcq ?? []) {
      if (q.context) {
        expect(bundle.contexts?.[q.context], `missing context ${q.context}`).toBeDefined();
      }
    }
  });

  it("preserves exact migrated counts for TN012, CT190, and ML018", async () => {
    const tn012 = await loadSubjectBundle("tn012");
    expect(tn012.chapters).toHaveLength(4);
    expect(tn012.lessons).toHaveLength(13);
    for (const l of tn012.lessons ?? []) {
      expect(l.content?.trim().length, `tn012 lesson ${l.id} content`).toBeGreaterThan(0);
    }
    expect(tn012.exercises).toHaveLength(42);
    expect(tn012.practicalExams).toHaveLength(2);
    expect(tn012.handbook?.errataTable?.rows).toHaveLength(12);

    const ct190 = await loadSubjectBundle("ct190");
    expect(ct190.chapters).toHaveLength(6);
    expect(Object.keys(ct190.diagrams ?? {})).toHaveLength(25);
    expect(ct190.mcq).toHaveLength(80);
    expect(ct190.sets).toHaveLength(2);
    expect(ct190.flashcards).toHaveLength(90);
    expect(ct190.handbook?.workedExamples).toHaveLength(10);

    const ml018 = await loadSubjectBundle("ml018");
    expect(ml018.chapters).toHaveLength(7);
    expect(ml018.mcq).toHaveLength(199);
    expect(ml018.sets).toHaveLength(10);
    expect(ml018.flashcards).toHaveLength(148);
    expect(ml018.handbook?.azotaSets).toHaveLength(10);
    expect((ml018.handbook?.cheatsheet ?? []).length).toBeGreaterThanOrEqual(3);
  });

  it("rejects unknown subject IDs in loadSubjectBundle", async () => {
    await expect(loadSubjectBundle("unknown" as SubjectId)).rejects.toThrow();
  });
});
