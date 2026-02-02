import { useCallback, useMemo } from 'react';
import { SimpleTreeView } from '@mui/x-tree-view/SimpleTreeView';
import { TreeItem } from '@mui/x-tree-view/TreeItem';
import type {
  Course,
  Year,
  Semester,
  Subject,
  Chapter,
  Module,
  HierarchyNode,
} from '../../types/hierarchy';

const PREFIX = {
  course: 'course',
  year: 'year',
  semester: 'semester',
  subject: 'subject',
  chapter: 'chapter',
  module: 'module',
} as const;

export type NodeKind = keyof typeof PREFIX;

function toItemId(kind: NodeKind, id: number): string {
  return `${PREFIX[kind]}-${id}`;
}

function parseItemId(itemId: string): { kind: NodeKind; id: number } | null {
  for (const kind of Object.keys(PREFIX) as NodeKind[]) {
    if (itemId.startsWith(`${PREFIX[kind]}-`)) {
      const id = parseInt(itemId.slice(PREFIX[kind].length + 1), 10);
      if (!Number.isNaN(id)) return { kind, id };
    }
  }
  return null;
}

function findNode(
  courses: Course[],
  kind: NodeKind,
  id: number
): HierarchyNode | null {
  for (const course of courses) {
    if (kind === 'course' && course.id === id) return course;
    for (const year of course.years) {
      if (kind === 'year' && year.id === id) return year;
      for (const semester of year.semesters) {
        if (kind === 'semester' && semester.id === id) return semester;
        for (const subject of semester.subjects) {
          if (kind === 'subject' && subject.id === id) return subject;
          for (const chapter of subject.chapters) {
            if (kind === 'chapter' && chapter.id === id) return chapter;
            for (const mod of chapter.modules) {
              if (kind === 'module' && mod.id === id) return mod;
            }
          }
        }
      }
    }
  }
  return null;
}

export interface HierarchyTreeProps {
  /** Full hierarchy data (e.g. from fetchHierarchyTree). */
  courses: Course[];
  /** Called when a node is selected. Receives the node data and its kind. */
  onSelect?: (node: HierarchyNode, kind: NodeKind) => void;
}

export function HierarchyTree({ courses, onSelect }: HierarchyTreeProps) {
  const defaultExpandedItems = useMemo(() => {
    const ids: string[] = [];
    for (const course of courses) {
      ids.push(toItemId('course', course.id));
      for (const year of course.years) {
        ids.push(toItemId('year', year.id));
        for (const semester of year.semesters) {
          ids.push(toItemId('semester', semester.id));
          for (const subject of semester.subjects) {
            ids.push(toItemId('subject', subject.id));
            for (const chapter of subject.chapters) {
              ids.push(toItemId('chapter', chapter.id));
            }
          }
        }
      }
    }
    return ids;
  }, [courses]);

  const handleSelectedItemsChange = useCallback(
    (_event: React.SyntheticEvent | null, itemIds: string | string[] | null) => {
      if (!onSelect) return;
      const id = Array.isArray(itemIds) ? itemIds[0] ?? null : itemIds;
      if (id == null) return;
      const parsed = parseItemId(id);
      if (!parsed) return;
      const node = findNode(courses, parsed.kind, parsed.id);
      if (node) onSelect(node, parsed.kind);
    },
    [courses, onSelect]
  );

  const renderCourse = (course: Course) => (
    <TreeItem
      key={toItemId('course', course.id)}
      itemId={toItemId('course', course.id)}
      label={`${course.name} (${course.code})`}
    >
      {course.years.map((year) => renderYear(year))}
    </TreeItem>
  );

  const renderYear = (year: Year) => (
    <TreeItem
      key={toItemId('year', year.id)}
      itemId={toItemId('year', year.id)}
      label={year.name}
    >
      {year.semesters.map((sem) => renderSemester(sem))}
    </TreeItem>
  );

  const renderSemester = (semester: Semester) => (
    <TreeItem
      key={toItemId('semester', semester.id)}
      itemId={toItemId('semester', semester.id)}
      label={semester.name}
    >
      {semester.subjects.map((subject) => renderSubject(subject))}
    </TreeItem>
  );

  const renderSubject = (subject: Subject) => (
    <TreeItem
      key={toItemId('subject', subject.id)}
      itemId={toItemId('subject', subject.id)}
      label={`${subject.name} (${subject.code})`}
    >
      {subject.chapters.map((chapter) => renderChapter(chapter))}
    </TreeItem>
  );

  const renderChapter = (chapter: Chapter) => (
    <TreeItem
      key={toItemId('chapter', chapter.id)}
      itemId={toItemId('chapter', chapter.id)}
      label={chapter.name}
    >
      {chapter.modules.map((mod) => renderModule(mod))}
    </TreeItem>
  );

  const renderModule = (mod: Module) => (
    <TreeItem
      key={toItemId('module', mod.id)}
      itemId={toItemId('module', mod.id)}
      label={mod.name}
    />
  );

  return (
    <SimpleTreeView
      defaultExpandedItems={defaultExpandedItems}
      onSelectedItemsChange={handleSelectedItemsChange}
      sx={{ flex: 1, minHeight: 0 }}
    >
      {courses.map((course) => renderCourse(course))}
    </SimpleTreeView>
  );
}
