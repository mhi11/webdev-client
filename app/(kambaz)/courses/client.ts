import axios from "axios";

const axiosWithCredentials = axios.create({
  withCredentials: true,
});

const HTTP_SERVER =
  process.env.NEXT_PUBLIC_HTTP_SERVER;

const COURSES_API = `${HTTP_SERVER}/api/courses`;
const USERS_API = `${HTTP_SERVER}/api/users`;
const MODULES_API = `${HTTP_SERVER}/api/modules`;
const ASSIGNMENTS_API = `${HTTP_SERVER}/api/assignments`;

// ==================== COURSES ====================

export const fetchAllCourses = async () => {
  const { data } =
    await axiosWithCredentials.get(
      COURSES_API
    );

  return data;
};

export const findCourseById = async (
  courseId: string
) => {
  const { data } =
    await axiosWithCredentials.get(
      `${COURSES_API}/${courseId}`
    );

  return data;
};

export const findMyCourses = async () => {
  const { data } =
    await axiosWithCredentials.get(
      `${USERS_API}/current/courses`
    );

  return data;
};

export const createCourse = async (
  course: unknown
) => {
  const { data } =
    await axiosWithCredentials.post(
      `${USERS_API}/current/courses`,
      course
    );

  return data;
};

export const deleteCourse = async (
  courseId: string
) => {
  const { data } =
    await axiosWithCredentials.delete(
      `${COURSES_API}/${courseId}`
    );

  return data;
};

export const updateCourse = async (
  course: { _id: string }
) => {
  const { data } =
    await axiosWithCredentials.put(
      `${COURSES_API}/${course._id}`,
      course
    );

  return data;
};

// ==================== MODULES ====================

export const findModulesForCourse = async (
  courseId: string
) => {
  const { data } =
    await axiosWithCredentials.get(
      `${COURSES_API}/${courseId}/modules`
    );

  return data;
};

export const createModuleForCourse = async (
  courseId: string,
  module: unknown
) => {
  const { data } =
    await axiosWithCredentials.post(
      `${COURSES_API}/${courseId}/modules`,
      module
    );

  return data;
};

export const deleteModule = async (
  moduleId: string
) => {
  const { data } =
    await axiosWithCredentials.delete(
      `${MODULES_API}/${moduleId}`
    );

  return data;
};

export const updateModule = async (
  module: { _id: string }
) => {
  const { data } =
    await axiosWithCredentials.put(
      `${MODULES_API}/${module._id}`,
      module
    );

  return data;
};

// ==================== ASSIGNMENTS ====================

export const findAssignmentsForCourse = async (
  courseId: string
) => {
  const { data } =
    await axiosWithCredentials.get(
      `${COURSES_API}/${courseId}/assignments`
    );

  return data;
};

export const createAssignmentForCourse = async (
  courseId: string,
  assignment: unknown
) => {
  const { data } =
    await axiosWithCredentials.post(
      `${COURSES_API}/${courseId}/assignments`,
      assignment
    );

  return data;
};

export const updateAssignment = async (
  assignment: { _id: string }
) => {
  const { data } =
    await axiosWithCredentials.put(
      `${ASSIGNMENTS_API}/${assignment._id}`,
      assignment
    );

  return data;
};

export const deleteAssignment = async (
  assignmentId: string
) => {
  const { data } =
    await axiosWithCredentials.delete(
      `${ASSIGNMENTS_API}/${assignmentId}`
    );

  return data;
};

// ==================== ENROLLMENTS ====================

export const findMyEnrollments = async () => {
  const { data } =
    await axiosWithCredentials.get(
      `${USERS_API}/current/enrollments`
    );

  return data;
};

export const enrollInCourse = async (
  courseId: string
) => {
  const { data } =
    await axiosWithCredentials.post(
      `${USERS_API}/current/courses/${courseId}/enrollments`
    );

  return data;
};

export const unenrollFromCourse = async (
  courseId: string
) => {
  const { data } =
    await axiosWithCredentials.delete(
      `${USERS_API}/current/courses/${courseId}/enrollments`
    );

  return data;
};

// ==================== PEOPLE ====================

export const findUsersForCourse = async (
  courseId: string
) => {
  const { data } =
    await axiosWithCredentials.get(
      `${COURSES_API}/${courseId}/users`
    );

  return data;
};

export const createUserForCourse = async (
  courseId: string,
  user: unknown
) => {
  const { data } =
    await axiosWithCredentials.post(
      `${COURSES_API}/${courseId}/users`,
      user
    );

  return data;
};

export const updateUser = async (
  user: { _id: string }
) => {
  const { data } =
    await axiosWithCredentials.put(
      `${USERS_API}/${user._id}`,
      user
    );

  return data;
};

export const deleteUser = async (
  userId: string
) => {
  const { data } =
    await axiosWithCredentials.delete(
      `${USERS_API}/${userId}`
    );

  return data;
};