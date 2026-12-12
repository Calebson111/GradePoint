const STORAGE_KEY = "gradepoint.appData.v1";
const MIGRATION_FLAG = "__semester_ids_migrated";

const DEFAULT_APP_DATA = {
  schemaVersion: 1,
  app: "GradePoint",
  updatedAt: new Date().toISOString(),
  settings: {
    theme: "system",
    gradeScaleId: "nigeria-5-point-default",
  },
  semesters: [],
};

function generateSemesterId() {
  return crypto.randomUUID?.() || `semester-${Date.now()}`;
}

function isValidId(id) {
  return typeof id === "string" && id.length > 0;
}

function migrateSemesterIds(semesters) {
  if (!Array.isArray(semesters)) {
    return { semesters: [], migrated: false };
  }

  const seenIds = new Set();
  const migrated = [];
  let migratedAny = false;

  for (const semester of semesters) {
    if (!semester || typeof semester !== "object") {
      continue;
    }

    const next = { ...semester };
    const currentId = next.id;

    if (!isValidId(currentId) || seenIds.has(currentId)) {
      let newId;
      do {
        newId = generateSemesterId();
      } while (seenIds.has(newId));
      next.id = newId;
      migratedAny = true;
    } else {
      seenIds.add(currentId);
    }

    migrated.push(next);
  }

  return { semesters: migrated, migrated: migratedAny };
}

export function loadAppData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_APP_DATA };
    }
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.schemaVersion !== 1) {
      return { ...DEFAULT_APP_DATA };
    }

    let semesters = Array.isArray(parsed.semesters) ? parsed.semesters : [];
    const alreadyMigrated = parsed[MIGRATION_FLAG] === true;

    if (!alreadyMigrated) {
      const result = migrateSemesterIds(semesters);
      if (result.migrated) {
        semesters = result.semesters;
        const persisted = {
          ...DEFAULT_APP_DATA,
          ...parsed,
          semesters,
          [MIGRATION_FLAG]: true,
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
        } catch (storeError) {
          console.warn("GradePoint: failed to persist migrated IDs", storeError);
        }
      }
    }

    return {
      ...DEFAULT_APP_DATA,
      ...parsed,
      semesters,
    };
  } catch (error) {
    console.warn("GradePoint: failed to read localStorage", error);
    return { ...DEFAULT_APP_DATA };
  }
}

export function saveAppData(appData) {
  try {
    const data = {
      ...appData,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return { success: true };
  } catch (error) {
    console.warn("GradePoint: failed to write to localStorage", error);
    return { success: false, error };
  }
}

export function clearAppData() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return { success: true };
  } catch (error) {
    console.warn("GradePoint: failed to clear localStorage", error);
    return { success: false, error };
  }
}

export function exportAppData() {
  try {
    const data = loadAppData();
    return {
      success: true,
      data,
      json: JSON.stringify(data, null, 2),
    };
  } catch (error) {
    return { success: false, error };
  }
}

export function importAppData(importedData, mode = "replace") {
  try {
    if (!importedData || importedData.schemaVersion !== 1) {
      return {
        success: false,
        error: "Unsupported or invalid backup file.",
      };
    }

    const current = loadAppData();

    let semesters;
    if (mode === "merge") {
      const existingIds = new Set(current.semesters.map((s) => s.id));
      semesters = [
        ...current.semesters,
        ...importedData.semesters.filter((s) => !existingIds.has(s.id)),
      ];
    } else {
      semesters = importedData.semesters || [];
    }

    const next = {
      ...current,
      semesters,
      updatedAt: new Date().toISOString(),
    };

    const result = saveAppData(next);
    return {
      success: result.success,
      error: result.error,
    };
  } catch (error) {
    return { success: false, error };
  }
}
