"use client";

import { create } from "zustand";
import assignmentsJson from "../database/assignments.json";

export type Assignment = (typeof assignmentsJson)[number] & {
  until?: string;
};

type AssignmentsStore = {
  assignments: Assignment[];
  setAssignments: (assignments: Assignment[]) => void;
  addAssignment: (assignment: Assignment) => void;
  deleteAssignment: (assignmentId: string) => void;
  updateAssignment: (assignment: Assignment) => void;
};

export const useAssignmentsStore =
  create<AssignmentsStore>((set) => ({
    assignments: [],

    setAssignments: (assignments) =>
      set({ assignments }),

    addAssignment: (assignment) =>
      set((state) => ({
        assignments: [...state.assignments, assignment],
      })),

    deleteAssignment: (assignmentId) =>
      set((state) => ({
        assignments: state.assignments.filter(
          (a) => a._id !== assignmentId
        ),
      })),

    updateAssignment: (assignment) =>
      set((state) => ({
        assignments: state.assignments.map((a) =>
          a._id === assignment._id ? assignment : a
        ),
      })),
  }));