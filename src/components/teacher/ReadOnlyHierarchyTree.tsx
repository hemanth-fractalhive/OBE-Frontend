import { useCallback, useMemo } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import { SimpleTreeView } from '@mui/x-tree-view/SimpleTreeView';
import { TreeItem } from '@mui/x-tree-view/TreeItem';
import type { Subject, Chapter } from '../../types/hierarchy';

const PREFIX = { subject: 'subject', chapter: 'chapter', module: 'module' } as const;

function toItemId(
  kind: keyof typeof PREFIX,
  id: number
): string {
  return `${PREFIX[kind]}-${id}`;
}

function parseItemId(
  itemId: string
): { kind: keyof typeof PREFIX; id: number } | null {
  if (itemId.startsWith('module-')) {
    const id = parseInt(itemId.slice(7), 10);
    return Number.isNaN(id) ? null : { kind: 'module', id };
  }
  if (itemId.startsWith('chapter-')) {
    const id = parseInt(itemId.slice(8), 10);
    return Number.isNaN(id) ? null : { kind: 'chapter', id };
  }
  if (itemId.startsWith('subject-')) {
    const id = parseInt(itemId.slice(8), 10);
    return Number.isNaN(id) ? null : { kind: 'subject', id };
  }
  return null;
}

export interface ReadOnlyHierarchyTreeProps {
  /** Subject with chapters and modules (Subject → Chapter → Module). */
  subject: Subject;
  /** Called when a module node is selected. */
  onModuleSelect?: (moduleId: number) => void;
  /** Called when upload is requested for a chapter (PDF/DOC at chapter level). */
  onChapterUpload?: (chapter: Chapter) => void;
}

export function ReadOnlyHierarchyTree({
  subject,
  onModuleSelect,
  onChapterUpload,
}: ReadOnlyHierarchyTreeProps) {
  const defaultExpandedItems = useMemo(() => {
    const ids: string[] = [toItemId('subject', subject.id)];
    for (const chapter of subject.chapters) {
      ids.push(toItemId('chapter', chapter.id));
    }
    return ids;
  }, [subject]);

  const handleSelectedItemsChange = useCallback(
    (_event: React.SyntheticEvent | null, itemIds: string | string[] | null) => {
      if (!onModuleSelect) return;
      const id = Array.isArray(itemIds) ? itemIds[0] ?? null : itemIds;
      if (id == null) return;
      const parsed = parseItemId(id);
      if (parsed?.kind === 'module') {
        onModuleSelect(parsed.id);
      }
    },
    [onModuleSelect]
  );

  const renderChapterLabel = useCallback(
    (chapter: Chapter) => (
      <Box
        component="span"
        sx={{ display: 'flex', alignItems: 'center', gap: 0.5, width: '100%' }}
        onClick={(e) => e.stopPropagation()}
      >
        <span>{chapter.name}</span>
        {onChapterUpload && (
          <Tooltip title="Upload PDF or document">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onChapterUpload(chapter);
              }}
              aria-label={`Upload content for ${chapter.name}`}
            >
              <UploadFileIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Box>
    ),
    [onChapterUpload]
  );

  const renderChapter = (chapter: Chapter) => (
    <TreeItem
      key={toItemId('chapter', chapter.id)}
      itemId={toItemId('chapter', chapter.id)}
      label={renderChapterLabel(chapter)}
    >
      {chapter.modules.map((mod) => (
        <TreeItem
          key={toItemId('module', mod.id)}
          itemId={toItemId('module', mod.id)}
          label={mod.name}
        />
      ))}
    </TreeItem>
  );

  return (
    <SimpleTreeView
      defaultExpandedItems={defaultExpandedItems}
      onSelectedItemsChange={handleSelectedItemsChange}
      sx={{ flex: 1, minHeight: 0 }}
    >
      <TreeItem
        itemId={toItemId('subject', subject.id)}
        label={`${subject.name} (${subject.code})`}
      >
        {subject.chapters.map((chapter) => renderChapter(chapter))}
      </TreeItem>
    </SimpleTreeView>
  );
}
