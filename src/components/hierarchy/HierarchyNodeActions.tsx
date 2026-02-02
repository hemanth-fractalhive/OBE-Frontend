import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import type {
  Course,
  Subject,
  Chapter,
  Module,
  HierarchyNode,
} from '../../types/hierarchy';
import type { NodeKind } from './HierarchyTree';

const CHILD_KIND: Record<Exclude<NodeKind, 'module'>, NodeKind> = {
  course: 'year',
  year: 'semester',
  semester: 'subject',
  subject: 'chapter',
  chapter: 'module',
};

const CHILD_LABEL: Record<Exclude<NodeKind, 'module'>, string> = {
  course: 'Add Year',
  year: 'Add Semester',
  semester: 'Add Subject',
  subject: 'Add Chapter',
  chapter: 'Add Module',
};

function getChildKind(kind: NodeKind): NodeKind | null {
  return kind === 'module' ? null : CHILD_KIND[kind];
}

function getAddChildLabel(kind: NodeKind): string | null {
  return kind === 'module' ? null : CHILD_LABEL[kind];
}

function NodeDetails({
  node,
  kind,
}: {
  node: HierarchyNode;
  kind: NodeKind;
}) {
  const common = (
    <>
      <Typography variant="body2" color="text.secondary">
        {kind.charAt(0).toUpperCase() + kind.slice(1)} · ID {node.id}
      </Typography>
      <Typography variant="subtitle1" fontWeight={600}>
        {node.name}
      </Typography>
    </>
  );

  if (kind === 'course') {
    const c = node as Course;
    return (
      <>
        {common}
        <Typography variant="body2" color="text.secondary">
          Code: {c.code}
        </Typography>
      </>
    );
  }
  if (kind === 'year' || kind === 'semester') {
    return common;
  }
  if (kind === 'subject') {
    const s = node as Subject;
    return (
      <>
        {common}
        <Typography variant="body2" color="text.secondary">
          Code: {s.code} · {s.credits} credits · {s.totalHours} h
        </Typography>
      </>
    );
  }
  if (kind === 'chapter') {
    const ch = node as Chapter;
    return (
      <>
        {common}
        {ch.description != null && ch.description !== '' && (
          <Typography variant="body2" color="text.secondary">
            {ch.description}
          </Typography>
        )}
      </>
    );
  }
  if (kind === 'module') {
    const m = node as Module;
    return (
      <>
        {common}
        <Typography variant="body2" color="text.secondary">
          {m.recommendedHours} h · {m.weightagePercent}% weightage
        </Typography>
      </>
    );
  }
  return common;
}

export interface HierarchyNodeActionsProps {
  /** Currently selected node, or null if none. */
  selectedNode: HierarchyNode | null;
  /** Kind of the selected node (must match selectedNode). */
  selectedKind: NodeKind | null;
  /** Called when "Add Child" is clicked. Parent opens form/dialog. */
  onAddChild?: (parentNode: HierarchyNode, childKind: NodeKind) => void;
  /**
   * Called when "Add Course" is clicked. Course is the root node and does NOT
   * require a selected parent. Must always be shown so admin can create a
   * course even when no node is selected.
   */
  onAddCourse?: () => void;
}

/** Add Course is the root-level action; do not hide when no node is selected. */
const ADD_COURSE_LABEL = 'Add Course';

export function HierarchyNodeActions({
  selectedNode,
  selectedKind,
  onAddChild,
  onAddCourse,
}: HierarchyNodeActionsProps) {
  const addCourseButton =
    onAddCourse != null ? (
      <Button
        variant="contained"
        size="small"
        startIcon={<AddIcon />}
        onClick={onAddCourse}
        fullWidth
      >
        {ADD_COURSE_LABEL}
      </Button>
    ) : null;

  if (selectedNode == null || selectedKind == null) {
    return (
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Typography variant="body2" color="text.secondary">
            Select a node to view details and add a child.
          </Typography>
          {addCourseButton}
        </Box>
      </Paper>
    );
  }

  const childKind = getChildKind(selectedKind);
  const addChildLabel = getAddChildLabel(selectedKind);

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {addCourseButton}
        <NodeDetails node={selectedNode} kind={selectedKind} />
        {childKind != null && addChildLabel != null && onAddChild != null && (
          <Button
            variant="contained"
            size="small"
            startIcon={<AddIcon />}
            onClick={() => onAddChild(selectedNode, childKind)}
          >
            {addChildLabel}
          </Button>
        )}
      </Box>
    </Paper>
  );
}
