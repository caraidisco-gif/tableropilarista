import { useState } from "react";
import { Plus, ChevronDown, ChevronRight, User, GraduationCap, CheckSquare, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface StudentRole {
  id: string;
  studentName: string;
  grade: string;
  role: string;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface RoleNode {
  id: string;
  title: string;
  assignee?: string | null;
  type: "teacher" | "student";
  subtasks?: Subtask[];
  studentRoles?: StudentRole[];
  children?: RoleNode[];
}

interface RolesTreeProps {
  node: RoleNode;
  onChange: (node: RoleNode) => void;
  depth?: number;
}

export default function RolesTree({ node, onChange, depth = 0 }: RolesTreeProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [addingChild, setAddingChild] = useState(false);
  const [addingStudent, setAddingStudent] = useState(false);
  const [newChildTitle, setNewChildTitle] = useState("");
  const [newChildAssignee, setNewChildAssignee] = useState("");
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentGrade, setNewStudentGrade] = useState("");
  const [newStudentRole, setNewStudentRole] = useState("");

  const hasChildren = (node.children?.length ?? 0) > 0;
  const hasStudents = (node.studentRoles?.length ?? 0) > 0;
  const hasSubtasks = (node.subtasks?.length ?? 0) > 0;

  function toggleSubtask(subtaskId: string) {
    onChange({
      ...node,
      subtasks: node.subtasks?.map(st =>
        st.id === subtaskId ? { ...st, completed: !st.completed } : st
      ),
    });
  }

  function addChild() {
    if (!newChildTitle.trim()) return;
    const child: RoleNode = {
      id: `node_${Date.now()}`,
      title: newChildTitle.trim(),
      assignee: newChildAssignee.trim() || null,
      type: "teacher",
      subtasks: [],
      studentRoles: [],
      children: [],
    };
    onChange({ ...node, children: [...(node.children ?? []), child] });
    setNewChildTitle("");
    setNewChildAssignee("");
    setAddingChild(false);
  }

  function addStudent() {
    if (!newStudentName.trim() || !newStudentRole.trim()) return;
    const student: StudentRole = {
      id: `sr_${Date.now()}`,
      studentName: newStudentName.trim(),
      grade: newStudentGrade.trim(),
      role: newStudentRole.trim(),
    };
    onChange({ ...node, studentRoles: [...(node.studentRoles ?? []), student] });
    setNewStudentName("");
    setNewStudentGrade("");
    setNewStudentRole("");
    setAddingStudent(false);
  }

  function updateChild(index: number, updated: RoleNode) {
    const children = [...(node.children ?? [])];
    children[index] = updated;
    onChange({ ...node, children });
  }

  const indentBorder = depth > 0;

  return (
    <div className={`${indentBorder ? "ml-6 pl-4 border-l-2 border-dashed border-border" : ""}`}>
      {/* Node header */}
      <div
        className={`flex items-start gap-3 p-3 rounded-xl mb-2 transition-all ${
          depth === 0 ? "bg-primary text-white" : "bg-card border border-border"
        }`}
        data-testid={`role-node-${node.id}`}
      >
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={`mt-0.5 flex-shrink-0 ${depth === 0 ? "text-white/70 hover:text-white" : "text-muted-foreground hover:text-foreground"}`}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
        </button>
        <div className={`p-1.5 rounded-lg flex-shrink-0 ${depth === 0 ? "bg-white/20" : "bg-primary/10"}`}>
          <User size={14} className={depth === 0 ? "text-white" : "text-primary"} />
        </div>
        <div className="flex-1 min-w-0">
          <p className={`font-semibold text-sm ${depth === 0 ? "text-white" : "text-foreground"}`}>
            {node.title}
          </p>
          {node.assignee && (
            <p className={`text-xs mt-0.5 ${depth === 0 ? "text-white/70" : "text-muted-foreground"}`}>
              {node.assignee}
            </p>
          )}
        </div>

        {/* Subtask progress */}
        {hasSubtasks && (
          <div className="flex-shrink-0 text-xs font-medium">
            <span className={depth === 0 ? "text-white/80" : "text-muted-foreground"}>
              {node.subtasks!.filter(s => s.completed).length}/{node.subtasks!.length}
            </span>
          </div>
        )}
      </div>

      {!collapsed && (
        <div className="space-y-2 mb-2">
          {/* Subtasks */}
          {hasSubtasks && (
            <div className="ml-3 space-y-1">
              {node.subtasks!.map(st => (
                <button
                  key={st.id}
                  onClick={() => toggleSubtask(st.id)}
                  className="flex items-center gap-2 w-full text-left text-sm px-2 py-1 rounded-lg hover:bg-muted transition-colors"
                  data-testid={`subtask-${st.id}`}
                >
                  {st.completed
                    ? <CheckSquare size={14} className="text-green-600 flex-shrink-0" />
                    : <Square size={14} className="text-muted-foreground flex-shrink-0" />}
                  <span className={st.completed ? "line-through text-muted-foreground" : "text-foreground"}>
                    {st.title}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Student roles */}
          {hasStudents && (
            <div className="ml-3 space-y-1">
              {node.studentRoles!.map(sr => (
                <div
                  key={sr.id}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-muted/50 border border-border"
                  data-testid={`student-role-${sr.id}`}
                >
                  <GraduationCap size={13} className="text-primary flex-shrink-0" />
                  <span className="text-sm text-foreground font-medium">{sr.studentName}</span>
                  <span className="text-xs text-muted-foreground">{sr.grade}</span>
                  <span className="ml-auto text-xs font-medium text-primary">{sr.role}</span>
                </div>
              ))}
            </div>
          )}

          {/* Add student form */}
          {addingStudent && (
            <div className="ml-3 p-2 bg-muted/30 rounded-lg border border-border space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <Input placeholder="Nombre del estudiante" value={newStudentName}
                  onChange={e => setNewStudentName(e.target.value)} className="text-xs h-8" />
                <Input placeholder="Grado (ej: 10-1)" value={newStudentGrade}
                  onChange={e => setNewStudentGrade(e.target.value)} className="text-xs h-8" />
              </div>
              <Input placeholder="Rol asignado" value={newStudentRole}
                onChange={e => setNewStudentRole(e.target.value)} className="text-xs h-8" />
              <div className="flex gap-2">
                <Button size="sm" onClick={addStudent} className="h-7 text-xs">Agregar</Button>
                <Button size="sm" variant="ghost" onClick={() => setAddingStudent(false)} className="h-7 text-xs">Cancelar</Button>
              </div>
            </div>
          )}

          {/* Children */}
          {(node.children ?? []).map((child, i) => (
            <RolesTree key={child.id} node={child} depth={depth + 1}
              onChange={(updated) => updateChild(i, updated)} />
          ))}

          {/* Add child form */}
          {addingChild && (
            <div className="ml-3 p-2 bg-muted/30 rounded-lg border border-border space-y-2">
              <Input placeholder="Área (ej: Logística)" value={newChildTitle}
                onChange={e => setNewChildTitle(e.target.value)} className="text-xs h-8" />
              <Input placeholder="Docente encargado" value={newChildAssignee}
                onChange={e => setNewChildAssignee(e.target.value)} className="text-xs h-8" />
              <div className="flex gap-2">
                <Button size="sm" onClick={addChild} className="h-7 text-xs">Agregar Área</Button>
                <Button size="sm" variant="ghost" onClick={() => setAddingChild(false)} className="h-7 text-xs">Cancelar</Button>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="ml-3 flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => setAddingChild(true)}
              className="h-7 text-xs text-muted-foreground hover:text-primary" data-testid={`add-child-${node.id}`}>
              <Plus size={12} className="mr-1" /> Área
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setAddingStudent(true)}
              className="h-7 text-xs text-muted-foreground hover:text-primary" data-testid={`add-student-${node.id}`}>
              <GraduationCap size={12} className="mr-1" /> Estudiante
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
