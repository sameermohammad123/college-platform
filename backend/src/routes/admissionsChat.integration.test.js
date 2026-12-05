import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import ChatConversation from "../models/ChatConversation.js";
import Department from "../models/Department.js";
import Enquiry from "../models/Enquiry.js";
import Facility from "../models/Facility.js";
import College from "../models/College.js";
import Event from "../models/Event.js";
import Notice from "../models/Notice.js";
import Faculty from "../models/Faculty.js";
import Placement from "../models/Placement.js";
import PortalUser from "../models/PortalUser.js";
import FacultyRecord from "../models/FacultyRecord.js";
import publicRoutes from "../routes/public.js";
import adminRoutes from "../routes/admin.js";
import portalRoutes from "../routes/portal.js";
import authRoutes from "../routes/auth.js";
import collegeContentRoutes from "../routes/collegeContent.js";

test("visitor message reaches admissions staff and staff reply returns to visitor", {
  skip: !process.env.MONGODB_URI && "MONGODB_URI is not configured; MongoDB integration test is run in CI"
}, async () => {
  process.env.JWT_SECRET = process.env.JWT_SECRET || "jits-integration-test-secret-at-least-32-chars";
  await mongoose.connect(process.env.MONGODB_URI);
  const app = express();
  app.use(express.json());
  app.use("/api/auth", authRoutes);
  app.use("/api/public", publicRoutes);
  app.use("/api/admin", portalRoutes);
  app.use("/api/portal", portalRoutes);
  app.use("/api/admin", adminRoutes);
  app.use("/api", collegeContentRoutes);
  const server = await new Promise(resolve => {
    const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
  });
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const sessionId = `jits_test_${Date.now()}_abcdef123456`;
  let admin;
  let superAdmin;
  let secondAdmissionsStaff;
  let editorAdmin;
  let inactiveAdmin;
  let otherFacultyUser;
  let facultyUser;
  let studentUser;
  let pendingFacultyUser;
  const testSlug = `ci-test-department-${Date.now()}`;
  const enquiryMarker = `JITSCRM${Date.now()}`;
  const enquiryEmails = [`${enquiryMarker.toLowerCase()}-new@example.test`, `${enquiryMarker.toLowerCase()}-closed@example.test`];
  const facilityName = `CI CSE Laboratory ${Date.now()}`;
  const collegeCode = `CIT${Date.now().toString().slice(-7)}`;
  const eventSlug = `ci-event-${Date.now()}`;
  const noticeSlug = `ci-notice-${Date.now()}`;
  const facultyTestName = `CI Faculty ${Date.now()}`;
  const placementTestName = `CI Placement ${Date.now()}`;

  try {
    await ChatConversation.deleteMany({ sessionId });
    admin = await Admin.create({
      name: "JITS Test Admissions",
      email: `jits-chat-test-${Date.now()}@example.test`,
      passwordHash: await bcrypt.hash("test-password-123", 4),
      role: "admissions_staff",
      active: true
    });
    const token = jwt.sign({ sub: admin._id.toString(), role: admin.role }, process.env.JWT_SECRET, { expiresIn: "5m" });
    superAdmin = await Admin.create({ name: "JITS Test Super Admin", email: `jits-super-test-${Date.now()}@example.test`, passwordHash: await bcrypt.hash("test-password-123", 4), role: "super_admin", active: true });
    const adminToken = jwt.sign({ sub: superAdmin._id.toString(), role: superAdmin.role }, process.env.JWT_SECRET, { expiresIn: "5m" });

    const admissionsAdminCrudDenied = await fetch(`${base}/admin/departments`, { headers: { Authorization: `Bearer ${token}` } });
    assert.equal(admissionsAdminCrudDenied.status, 403, "admissions staff cannot access academic content administration");
    const admissionsFacultyApprovalsDenied = await fetch(`${base}/admin/faculty-applications`, { headers: { Authorization: `Bearer ${token}` } });
    assert.equal(admissionsFacultyApprovalsDenied.status, 403, "admissions staff cannot approve faculty accounts");

    editorAdmin = await Admin.create({ name: "CI Test Editor", email: `jits-editor-${Date.now()}@example.test`, passwordHash: await bcrypt.hash("test-password-123", 4), role: "editor", active: true });
    const editorToken = jwt.sign({ sub: editorAdmin._id.toString(), role: editorAdmin.role }, process.env.JWT_SECRET, { expiresIn: "5m" });
    const editorCanReadDepartments = await fetch(`${base}/admin/departments`, { headers: { Authorization: `Bearer ${editorToken}` } });
    assert.equal(editorCanReadDepartments.status, 200, "editors can access content administration");
    const editorCannotDeleteAllEnquiries = await fetch(`${base}/admin/enquiries`, { method: "DELETE", headers: { Authorization: `Bearer ${editorToken}` } });
    assert.equal(editorCannotDeleteAllEnquiries.status, 403, "editors cannot perform super-admin-only destructive actions");
    const editorCannotApproveFaculty = await fetch(`${base}/admin/faculty-applications`, { headers: { Authorization: `Bearer ${editorToken}` } });
    assert.equal(editorCannotApproveFaculty.status, 403, "editors cannot approve faculty registrations");

    inactiveAdmin = await Admin.create({ name: "CI Inactive Admin", email: `jits-inactive-${Date.now()}@example.test`, passwordHash: await bcrypt.hash("test-password-123", 4), role: "super_admin", active: false });
    const inactiveToken = jwt.sign({ sub: inactiveAdmin._id.toString(), role: inactiveAdmin.role }, process.env.JWT_SECRET, { expiresIn: "5m" });
    const inactiveAdminDenied = await fetch(`${base}/admin/departments`, { headers: { Authorization: `Bearer ${inactiveToken}` } });
    assert.equal(inactiveAdminDenied.status, 401, "inactive admin accounts cannot access protected routes");
    const visitor = { name: "Test Visitor", email: "visitor@example.com", phone: "+91 98765 43210" };

    const sent = await fetch(`${base}/public/assistant-conversations/${sessionId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "I need admission information.", visitor })
    });
    assert.equal(sent.status, 201);
    const saved = await ChatConversation.findOne({ sessionId }).lean();
    assert.equal(saved.visitor.email, visitor.email);
    assert.equal(saved.messages.length, 1);
    assert.equal(saved.messages[0].role, "user");

    const inbox = await fetch(`${base}/admin/assistant-conversations?channel=admissions`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    assert.equal(inbox.status, 200);
    const inboxData = await inbox.json();
    const conversation = inboxData.items.find(item => item.sessionId === sessionId);
    assert.ok(conversation, "visitor conversation should appear in admissions staff inbox");

    secondAdmissionsStaff = await Admin.create({ name: "CI Assigned Staff", email: `jits-assigned-1796142136028@example.test`, passwordHash: await bcrypt.hash("test-password-123", 4), role: "admissions_staff", active: true });
    const invalidAssignee = await fetch(`${base}/admin/assistant-conversations/${conversation._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ assignedTo: superAdmin._id.toString(), status: "in_progress" }) });
    assert.equal(invalidAssignee.status, 400, "conversations can only be assigned to active admissions staff, not general administrators");
    const assigned = await fetch(`${base}/admin/assistant-conversations/${conversation._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ assignedTo: secondAdmissionsStaff._id.toString(), status: "in_progress" }) });
    assert.equal(assigned.status, 200, "super admin can assign an admissions conversation");
    const assignedItem = (await assigned.json()).item;
    assert.equal(assignedItem.assignedTo._id, secondAdmissionsStaff._id.toString());
    assert.equal(assignedItem.status, "in_progress");

    const staffToken = jwt.sign({ sub: secondAdmissionsStaff._id.toString(), role: secondAdmissionsStaff.role }, process.env.JWT_SECRET, { expiresIn: "5m" });
    const staffReassignment = await fetch(`${base}/admin/assistant-conversations/${conversation._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${staffToken}` }, body: JSON.stringify({ assignedTo: admin._id.toString(), status: "resolved" }) });
    assert.equal(staffReassignment.status, 403, "admissions staff cannot reassign conversations");
    const staffResolve = await fetch(`${base}/admin/assistant-conversations/${conversation._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${staffToken}` }, body: JSON.stringify({ status: "resolved" }) });
    assert.equal(staffResolve.status, 200, "assigned admissions staff can resolve their conversation");
    assert.equal((await staffResolve.json()).item.status, "resolved");


    const previousOwnerReply = await fetch(`${base}/admin/assistant-conversations/${conversation._id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ message: "This reply should be denied after reassignment." })
    });
    assert.equal(previousOwnerReply.status, 403, "staff must not reply after a conversation is assigned to another staff member");
    const previousOwnerInbox = await fetch(`${base}/admin/assistant-conversations?channel=admissions`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    assert.ok(!(await previousOwnerInbox.json()).items.some(item => item._id === conversation._id.toString()), "staff inbox must hide conversations assigned to another staff member");

    const reply = await fetch(`${base}/admin/assistant-conversations/${conversation._id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${staffToken}` },
      body: JSON.stringify({ message: "Hello, our admissions team can help you." })
    });
    assert.equal(reply.status, 201);

    const visitorView = await fetch(`${base}/public/assistant-conversations/${sessionId}`);
    assert.equal(visitorView.status, 200);
    assert.equal(visitorView.headers.get("cache-control"), "no-store");
    const visitorData = await visitorView.json();
    assert.equal(visitorData.messages.length, 2);
    assert.equal(visitorData.messages[1].role, "staff");
    assert.equal(visitorData.messages[1].content, "Hello, our admissions team can help you.");

    const createdCollegeResponse = await fetch(`${base}/admin/colleges`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ name: "CI Engineering College", code: collegeCode, category: "engineering", description: "Integration test college", active: true }) });
    assert.equal(createdCollegeResponse.status, 201);
    const createdCollege = (await createdCollegeResponse.json()).item;
    assert.ok((await (await fetch(`${base}/public/colleges`)).json()).items.some(item => item._id === createdCollege._id));
    const deactivateCollege = await fetch(`${base}/admin/colleges/${createdCollege._id}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ active: false }) });
    assert.equal(deactivateCollege.status, 200);
    assert.ok(!(await (await fetch(`${base}/public/colleges`)).json()).items.some(item => item._id === createdCollege._id));
    const deleteCollege = await fetch(`${base}/admin/colleges/${createdCollege._id}`, { method: "DELETE", headers: { Authorization: `Bearer ${adminToken}` } });
    assert.equal(deleteCollege.status, 200);
    assert.equal(await College.exists({ _id: createdCollege._id }), null);

    const createdFacultyResponse = await fetch(`${base}/admin/faculty`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ name: facultyTestName, department: "CSE", designation: "Assistant Professor", status: "active", approved: false }) });
    assert.equal(createdFacultyResponse.status, 201);
    const createdFacultyContent = (await createdFacultyResponse.json()).item;
    const publicFacultyHidden = await fetch(`${base}/public/faculty?department=CSE`);
    assert.equal(publicFacultyHidden.status, 200);
    assert.ok(!(await publicFacultyHidden.json()).items.some(item => item._id === createdFacultyContent._id), "unapproved faculty profiles must not be public");
    const facultyPublished = await fetch(`${base}/admin/faculty/${createdFacultyContent._id}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ approved: true }) });
    assert.equal(facultyPublished.status, 200);
    assert.ok((await (await fetch(`${base}/public/faculty?department=CSE`)).json()).items.some(item => item._id === createdFacultyContent._id));
    const facultyDeleted = await fetch(`${base}/admin/faculty/${createdFacultyContent._id}`, { method: "DELETE", headers: { Authorization: `Bearer ${adminToken}` } });
    assert.equal(facultyDeleted.status, 200);
    assert.equal(await Faculty.exists({ _id: createdFacultyContent._id }), null);

    const createdPlacementResponse = await fetch(`${base}/admin/placements`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ studentName: placementTestName, department: "CSE", batch: "2026", company: "CI Technologies", packageLpa: 12, published: true, verified: false }) });
    assert.equal(createdPlacementResponse.status, 201);
    const createdPlacement = (await createdPlacementResponse.json()).item;
    const publicPlacementHidden = await fetch(`${base}/public/placements?department=CSE`);
    assert.equal(publicPlacementHidden.status, 200);
    assert.ok(!(await publicPlacementHidden.json()).items.some(item => item._id === createdPlacement._id), "unverified placements must not be public");
    const verifiedPlacement = await fetch(`${base}/admin/placements/${createdPlacement._id}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ verified: true }) });
    assert.equal(verifiedPlacement.status, 200);
    assert.ok((await (await fetch(`${base}/public/placements?department=CSE`)).json()).items.some(item => item._id === createdPlacement._id));
    const deletedPlacement = await fetch(`${base}/admin/placements/${createdPlacement._id}`, { method: "DELETE", headers: { Authorization: `Bearer ${adminToken}` } });
    assert.equal(deletedPlacement.status, 200);
    assert.equal(await Placement.exists({ _id: createdPlacement._id }), null);

    const createdEventResponse = await fetch(`${base}/admin/events`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ title: "CI Integration Event", slug: eventSlug, category: "Academic", summary: "Test event", published: true }) });
    assert.equal(createdEventResponse.status, 201);
    const eventId = (await createdEventResponse.json()).item._id;
    const publicEvents = await fetch(`${base}/public/events`);
    assert.ok((await publicEvents.json()).items.some(item => item._id === eventId));
    const updatedEventResponse = await fetch(`${base}/admin/events/${eventId}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ summary: "Updated test event", published: false }) });
    assert.equal(updatedEventResponse.status, 200);
    assert.equal((await updatedEventResponse.json()).item.summary, "Updated test event");
    assert.ok(!(await (await fetch(`${base}/public/events`)).json()).items.some(item => item._id === eventId), "unpublished events must not be public");
    const deletedEventResponse = await fetch(`${base}/admin/events/${eventId}`, { method: "DELETE", headers: { Authorization: `Bearer ${adminToken}` } });
    assert.equal(deletedEventResponse.status, 200);
    assert.equal(await Event.exists({ _id: eventId }), null);

    const createdNoticeResponse = await fetch(`${base}/admin/notices`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ title: "CI Integration Notice", slug: noticeSlug, category: "academic", summary: "Test notice", content: "Notice content", active: true }) });
    assert.equal(createdNoticeResponse.status, 201);
    const noticeId = (await createdNoticeResponse.json()).item._id;
    const publicNotices = await fetch(`${base}/public/notices?category=academic`);
    assert.ok((await publicNotices.json()).items.some(item => item._id === noticeId));
    const publicNoticeDetail = await fetch(`${base}/public/notices/${noticeSlug}`);
    assert.equal(publicNoticeDetail.status, 200);
    const updatedNoticeResponse = await fetch(`${base}/admin/notices/${noticeId}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ summary: "Updated notice summary", isUrgent: true }) });
    assert.equal(updatedNoticeResponse.status, 200);
    assert.equal((await updatedNoticeResponse.json()).item.isUrgent, true);
    const deletedNoticeResponse = await fetch(`${base}/admin/notices/${noticeId}`, { method: "DELETE", headers: { Authorization: `Bearer ${adminToken}` } });
    assert.equal(deletedNoticeResponse.status, 200);
    assert.equal(await Notice.exists({ _id: noticeId }), null);

    const createdDepartment = await fetch(`${base}/admin/departments`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ name: "CI Test Department", slug: testSlug, shortName: "CIT", description: "Temporary CRUD integration record" }) });
    assert.equal(createdDepartment.status, 201);
    const createdData = await createdDepartment.json();
    const departmentId = createdData.item._id;
    const updatedDepartment = await fetch(`${base}/admin/departments/${departmentId}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ description: "Updated by MongoDB integration test" }) });
    assert.equal(updatedDepartment.status, 200);
    assert.equal((await updatedDepartment.json()).item.description, "Updated by MongoDB integration test");
    const departmentList = await fetch(`${base}/admin/departments`, { headers: { Authorization: `Bearer ${adminToken}` } });
    assert.ok((await departmentList.json()).items.some(item => item.slug === testSlug));
    const deletedDepartment = await fetch(`${base}/admin/departments/${departmentId}`, { method: "DELETE", headers: { Authorization: `Bearer ${adminToken}` } });
    assert.equal(deletedDepartment.status, 200);
    assert.equal(await Department.exists({ _id: departmentId }), null);

    await Enquiry.create([
      { name: "CRM Search New", email: enquiryEmails[0], phone: "+919876543210", course: enquiryMarker, status: "new" },
      { name: "CRM Search Closed", email: enquiryEmails[1], phone: "+919876543211", course: enquiryMarker, status: "closed" }
    ]);
    const crmSearch = await fetch(`${base}/admin/enquiries?search=${enquiryMarker}&status=new&page=1&limit=10`, { headers: { Authorization: `Bearer ${adminToken}` } });
    assert.equal(crmSearch.status, 200);
    const crmData = await crmSearch.json();
    assert.equal(crmData.total, 1, "CRM search and status filter should apply across the database");
    assert.equal(crmData.items[0].email, enquiryEmails[0]);
    assert.equal(crmData.counts.total, 2, "CRM summary counts should include all enquiry records");
    assert.equal(crmData.counts.new, 1);
    assert.equal(crmData.counts.closed, 1);
    const invalidEnquiryStatus = await fetch(`${base}/admin/enquiries/${(await Enquiry.findOne({ email: enquiryEmails[0] }))._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ status: "admitted" }) });
    assert.equal(invalidEnquiryStatus.status, 400, "unsupported enquiry statuses should return a validation response");
    const validEnquiryStatus = await fetch(`${base}/admin/enquiries/${(await Enquiry.findOne({ email: enquiryEmails[0] }))._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ status: "contacted" }) });
    assert.equal(validEnquiryStatus.status, 200);
    assert.equal((await validEnquiryStatus.json()).item.status, "contacted");
    const crmEnquiry = await Enquiry.findOne({ email: enquiryEmails[0] });
    const assignedEnquiry = await fetch(`${base}/admin/enquiries/${crmEnquiry._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ assignedTo: secondAdmissionsStaff._id.toString(), followUpAt: "2026-12-10T10:00:00.000Z", note: "Call applicant about CSE admission." }) });
    assert.equal(assignedEnquiry.status, 200);
    const assignedEnquiryItem = (await assignedEnquiry.json()).item;
    assert.equal(assignedEnquiryItem.assignedTo._id, secondAdmissionsStaff._id.toString());
    assert.equal(new Date(assignedEnquiryItem.followUpAt).toISOString(), "2026-12-10T10:00:00.000Z");
    assert.equal(assignedEnquiryItem.notes[0].text, "Call applicant about CSE admission.");
    const staffEnquiries = await fetch(`${base}/admin/enquiries?status=all`, { headers: { Authorization: `Bearer ${staffToken}` } });
    assert.equal(staffEnquiries.status, 200);
    assert.ok((await staffEnquiries.json()).items.some(item => item._id === crmEnquiry._id.toString()), "staff should see their assigned enquiry");
    const staffUnassigned = await fetch(`${base}/admin/enquiries/${(await Enquiry.findOne({ email: enquiryEmails[1] }))._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${staffToken}` }, body: JSON.stringify({ status: "contacted" }) });
    assert.equal(staffUnassigned.status, 404, "staff must not edit enquiries assigned to someone else");
    const staffCannotReassign = await fetch(`${base}/admin/enquiries/${crmEnquiry._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${staffToken}` }, body: JSON.stringify({ assignedTo: admin._id.toString() }) });
    assert.equal(staffCannotReassign.status, 403);
    const staffFollowUp = await fetch(`${base}/admin/enquiries/${crmEnquiry._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${staffToken}` }, body: JSON.stringify({ status: "contacted", followUpAt: "2026-12-11T10:00:00.000Z", note: "Spoke with applicant; send details." }) });
    assert.equal(staffFollowUp.status, 200);
    assert.equal((await staffFollowUp.json()).item.notes.length, 2);

    const crmRegexSafe = await fetch(`${base}/admin/enquiries?search=%5B&status=all`, { headers: { Authorization: `Bearer ${adminToken}` } });
    assert.equal(crmRegexSafe.status, 200, "search input containing regex metacharacters must be treated literally");

    const createdFacilityResponse = await fetch(`${base}/admin/facilities`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ name: facilityName, category: "Laboratory", department: "CSE", description: "Integration test facility", active: true }) });
    assert.equal(createdFacilityResponse.status, 201);
    const createdFacility = (await createdFacilityResponse.json()).item;
    const publicFacilityResponse = await fetch(`${base}/public/facilities?department=CSE`);
    assert.equal(publicFacilityResponse.status, 200);
    assert.ok((await publicFacilityResponse.json()).items.some(item => item._id === createdFacility._id));
    const updatedFacilityResponse = await fetch(`${base}/admin/facilities/${createdFacility._id}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ description: "Updated CSE lab description" }) });
    assert.equal(updatedFacilityResponse.status, 200);
    assert.equal((await updatedFacilityResponse.json()).item.description, "Updated CSE lab description");
    const deletedFacilityResponse = await fetch(`${base}/admin/facilities/${createdFacility._id}`, { method: "DELETE", headers: { Authorization: `Bearer ${adminToken}` } });
    assert.equal(deletedFacilityResponse.status, 200);
    assert.equal(await Facility.exists({ _id: createdFacility._id }), null);

    const studentEmail = `jits-student-test-${Date.now()}@example.test`;
    const createStudentResponse = await fetch(`${base}/admin/students`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ name: "CI Student", email: studentEmail, mobile: "+919876543210", password: "student-password-123", rollNumber: "CI-STUDENT-UPDATED", department: "CSE", semester: "M.Tech II-I" }) });
    assert.equal(createStudentResponse.status, 201);
    const duplicateRollStudent = await fetch(`${base}/admin/students`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ name: "Duplicate Roll Student", email: `duplicate-roll-${Date.now()}@example.test`, mobile: "+919876543212", password: "student-password-123", rollNumber: "CI-STUDENT-UPDATED", department: "CSE" }) });
    assert.equal(duplicateRollStudent.status, 409, "student roll numbers must be unique");
    studentUser = await PortalUser.findOne({ email: studentEmail });
    const studentLogin = await fetch(`${base}/auth/portal/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: studentUser.email, password: "student-password-123", role: "student" }) });
    assert.equal(studentLogin.status, 200, "active student should be able to sign in");
    const studentSession = await studentLogin.json();
    const studentPortal = await fetch(`${base}/portal/me`, { headers: { Authorization: `Bearer ${studentSession.token}` } });
    assert.equal(studentPortal.status, 200, "student portal token should open the student portal");
    assert.equal((await studentPortal.json()).user.role, "student");
    const studentFacultyModuleDenied = await fetch(`${base}/portal/faculty/research`, { headers: { Authorization: `Bearer ${studentSession.token}` } });
    assert.equal(studentFacultyModuleDenied.status, 403, "student accounts cannot access faculty modules");
    const studentAdminDenied = await fetch(`${base}/admin/departments`, { headers: { Authorization: `Bearer ${studentSession.token}` } });
    assert.equal(studentAdminDenied.status, 401, "portal tokens must never access admin endpoints");
    const adminStudentList = await fetch(`${base}/admin/students`, { headers: { Authorization: `Bearer ${adminToken}` } });
    assert.equal(adminStudentList.status, 200);
    assert.ok((await adminStudentList.json()).items.some(item => item._id === studentUser._id.toString()));
    const studentUpdate = await fetch(`${base}/admin/students/${studentUser._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ semester: "M.Tech II-I", attendance: [{ subject: "Quantum Computing", percentage: 92 }], results: [{ subject: "Quantum Computing", grade: "A" }], hallTicketUrl: "/uploads/ci-hall-ticket.pdf" }) });
    assert.equal(studentUpdate.status, 200);
    const updatedStudent = (await studentUpdate.json()).item;
    assert.equal(updatedStudent.attendance[0].percentage, 92);
    assert.equal(updatedStudent.semester, "M.Tech II-I");
    assert.equal(updatedStudent.hallTicketUrl, "/uploads/ci-hall-ticket.pdf");
    const studentProfileUpdate = await fetch(`${base}/admin/students/${studentUser._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ name: "CI Student Updated", email: `updated-${studentEmail}`, mobile: "+919876543219", rollNumber: "CI-STUDENT-UPDATED", department: "CSE-AI", password: "student-password-updated" }) });
    assert.equal(studentProfileUpdate.status, 200);
    const updatedProfile = (await studentProfileUpdate.json()).item;
    assert.equal(updatedProfile.name, "CI Student Updated");
    assert.equal(updatedProfile.email, `updated-${studentEmail}`);
    assert.equal(updatedProfile.mobile, "+919876543219");
    assert.equal(updatedProfile.rollNumber, "CI-STUDENT-UPDATED");
    assert.equal(updatedProfile.department, "CSE-AI");
    const updatedStudentLogin = await fetch(`${base}/auth/portal/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: updatedProfile.email, password: "student-password-updated", role: "student" }) });
    assert.equal(updatedStudentLogin.status, 200, "admin password changes must update the student login hash");
    const invalidStudentPassword = await fetch(`${base}/admin/students/${studentUser._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ password: "short" }) });
    assert.equal(invalidStudentPassword.status, 400);


    const pendingFacultyEmail = `jits-pending-faculty-${Date.now()}@example.test`;
    const facultyRegistration = await fetch(`${base}/auth/faculty/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "CI Pending Faculty", email: pendingFacultyEmail, mobile: "+919876543211", password: "faculty-password-123" }) });
    assert.equal(facultyRegistration.status, 201);
    pendingFacultyUser = await PortalUser.findOne({ email: pendingFacultyEmail });
    const pendingFacultyLogin = await fetch(`${base}/auth/portal/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: pendingFacultyUser.email, password: "faculty-password-123", role: "faculty" }) });
    assert.equal(pendingFacultyLogin.status, 403, "pending faculty must not receive a portal token");
    const duplicateCrossRoleEmail = await fetch(`${base}/admin/students/${studentUser._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ email: pendingFacultyEmail }) });
    assert.equal(duplicateCrossRoleEmail.status, 409, "student email updates must not collide with faculty accounts");
    const facultyApplications = await fetch(`${base}/admin/faculty-applications`, { headers: { Authorization: `Bearer ${adminToken}` } });
    assert.equal(facultyApplications.status, 200);
    assert.ok((await facultyApplications.json()).items.some(item => item._id === pendingFacultyUser._id.toString()));
    const approveFacultyApplication = await fetch(`${base}/admin/faculty-applications/${pendingFacultyUser._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ decision: "approved" }) });
    assert.equal(approveFacultyApplication.status, 200);
    assert.equal((await PortalUser.findById(pendingFacultyUser._id)).active, true);
    const approvedFacultyLogin = await fetch(`${base}/auth/portal/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: pendingFacultyUser.email, password: "faculty-password-123", role: "faculty" }) });
    assert.equal(approvedFacultyLogin.status, 200, "approved faculty should be able to sign in");


    facultyUser = await PortalUser.create({ name: "CI Faculty", email: `jits-faculty-test-${Date.now()}@example.test`, mobile: "+919876543210", passwordHash: await bcrypt.hash("test-password-123", 4), role: "faculty", facultyApproval: "approved", active: true });
    const facultyRecord = await FacultyRecord.create({ faculty: facultyUser._id, module: "research", title: "CI Research Submission", details: "Pending admin review", data: { researchType: "Conference paper" }, status: "pending" });
    const pendingRecords = await fetch(`${base}/admin/faculty-records?status=pending`, { headers: { Authorization: `Bearer ${adminToken}` } });
    assert.equal(pendingRecords.status, 200);
    assert.ok((await pendingRecords.json()).items.some(item => item._id === facultyRecord._id.toString()));
    const approveRecord = await fetch(`${base}/admin/faculty-records/${facultyRecord._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ decision: "approved" }) });
    assert.equal(approveRecord.status, 200);
    assert.equal((await FacultyRecord.findById(facultyRecord._id)).status, "approved");
    const facultyToken = jwt.sign({ sub: facultyUser._id.toString(), role: "faculty", kind: "portal" }, process.env.JWT_SECRET, { expiresIn: "5m" });
    otherFacultyUser = await PortalUser.create({ name: "CI Other Faculty", email: `jits-other-faculty-${Date.now()}@example.test`, mobile: "+919876543212", passwordHash: await bcrypt.hash("test-password-123", 4), role: "faculty", facultyApproval: "approved", active: true });
    const otherFacultyToken = jwt.sign({ sub: otherFacultyUser._id.toString(), role: "faculty", kind: "portal" }, process.env.JWT_SECRET, { expiresIn: "5m" });
    const otherFacultyRecords = await fetch(`${base}/portal/faculty/research`, { headers: { Authorization: `Bearer ${otherFacultyToken}` } });
    assert.equal(otherFacultyRecords.status, 200);
    assert.ok(!(await otherFacultyRecords.json()).items.some(item => item._id === facultyRecord._id.toString()), "faculty members cannot read another faculty member's submissions");
    const otherFacultyEditDenied = await fetch(`${base}/portal/faculty/research/${facultyRecord._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${otherFacultyToken}` }, body: JSON.stringify({ title: "Unauthorized edit" }) });
    assert.equal(otherFacultyEditDenied.status, 404, "faculty members cannot edit another faculty member's records");
    const otherFacultyDeleteDenied = await fetch(`${base}/portal/faculty/research/${facultyRecord._id}`, { method: "DELETE", headers: { Authorization: `Bearer ${otherFacultyToken}` } });
    assert.equal(otherFacultyDeleteDenied.status, 404, "faculty members cannot delete another faculty member's records");
    assert.equal((await FacultyRecord.findById(facultyRecord._id)).title, "CI Research Submission", "another faculty member's record must remain unchanged");
    const editedRecord = await fetch(`${base}/portal/faculty/research/${facultyRecord._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${facultyToken}` }, body: JSON.stringify({ title: "Updated CI Research Submission", data: { researchType: "Journal paper", publicationDate: "2026-11-30" } }) });
    assert.equal(editedRecord.status, 200);
    const facultyProfileUpdate = await fetch(`${base}/portal/faculty/profile`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${facultyToken}` }, body: JSON.stringify({ designation: "Assistant Professor", department: "CSE", bio: "Computer science educator", teachingVideo: "https://example.com/demo" }) });
    assert.equal(facultyProfileUpdate.status, 200);
    assert.equal((await facultyProfileUpdate.json()).user.designation, "Assistant Professor");
    const invalidAttendanceSubmission = await fetch(`${base}/portal/faculty/attendance`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${facultyToken}` }, body: JSON.stringify({ title: "Incomplete attendance", data: { subject: "JavaScript" } }) });
    assert.equal(invalidAttendanceSubmission.status, 400, "faculty attendance submissions must validate required fields");
    const validAttendanceSubmission = await fetch(`${base}/portal/faculty/attendance`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${facultyToken}` }, body: JSON.stringify({ title: "CSE A2 JavaScript attendance", data: { attendanceDate: "2026-12-02", subject: "JavaScript", section: "CSE A2", attendanceEntries: [{ studentName: "CI Student", rollNumber: "CI-STUDENT-UPDATED", status: "present" }] } }) });
    assert.equal(validAttendanceSubmission.status, 201);
    assert.equal((await validAttendanceSubmission.json()).item.status, "pending");
    const attendanceRecord = await FacultyRecord.findOne({ faculty: facultyUser._id, module: "attendance", title: "CSE A2 JavaScript attendance" });
    assert.ok(attendanceRecord);
    const approveAttendance = await fetch(`${base}/admin/faculty-records/${attendanceRecord._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ decision: "approved" }) });
    assert.equal(approveAttendance.status, 200);
    const syncedStudent = await PortalUser.findById(studentUser._id);
    const javascriptAttendance = syncedStudent.attendance.find(item => item.subject === "JavaScript");
    assert.equal(javascriptAttendance.percentage, 100);
    const editedAttendance = await fetch(`${base}/portal/faculty/attendance/${attendanceRecord._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${facultyToken}` }, body: JSON.stringify({ data: { attendanceDate: "2026-12-02", subject: "JavaScript", section: "CSE A2", attendanceEntries: [{ studentName: "CI Student", rollNumber: "CI-STUDENT-UPDATED", status: "absent" }] } }) });
    assert.equal(editedAttendance.status, 200);
    assert.equal((await editedAttendance.json()).item.status, "pending", "editing approved attendance must return it to review");
    const studentAfterAttendanceEdit = await PortalUser.findById(studentUser._id);
    assert.ok(!studentAfterAttendanceEdit.attendance.some(item => item.subject === "JavaScript"), "editing approved attendance must remove its old contribution until reapproved");
    const approveEditedAttendance = await fetch(`${base}/admin/faculty-records/${attendanceRecord._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ decision: "approved" }) });
    assert.equal(approveEditedAttendance.status, 200);
    const studentAfterReapproval = await PortalUser.findById(studentUser._id);
    assert.equal(studentAfterReapproval.attendance.find(item => item.subject === "JavaScript").percentage, 0, "reapproved edited attendance must recalculate the student percentage");
    const rejectAttendance = await fetch(`${base}/admin/faculty-records/${attendanceRecord._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ decision: "rejected" }) });
    assert.equal(rejectAttendance.status, 200);
    const studentAfterRejection = await PortalUser.findById(studentUser._id);
    assert.ok(!studentAfterRejection.attendance.some(item => item.subject === "JavaScript"), "rejected attendance must be removed from student totals");
    const reapproveForDeletion = await fetch(`${base}/admin/faculty-records/${attendanceRecord._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ decision: "approved" }) });
    assert.equal(reapproveForDeletion.status, 200);
    assert.equal((await PortalUser.findById(studentUser._id)).attendance.find(item => item.subject === "JavaScript").percentage, 0);
    const deleteApprovedAttendance = await fetch(`${base}/portal/faculty/attendance/${attendanceRecord._id}`, { method: "DELETE", headers: { Authorization: `Bearer ${facultyToken}` } });
    assert.equal(deleteApprovedAttendance.status, 200);
    const studentAfterAttendanceDelete = await PortalUser.findById(studentUser._id);
    assert.ok(!studentAfterAttendanceDelete.attendance.some(item => item.subject === "JavaScript"), "deleting approved attendance must remove its contribution from student totals");

    const facultyOwnRecords = await fetch(`${base}/portal/faculty/research`, { headers: { Authorization: `Bearer ${facultyToken}` } });
    assert.equal(facultyOwnRecords.status, 200);
    const facultyCreatedRecord = await fetch(`${base}/portal/faculty/research`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${facultyToken}` }, body: JSON.stringify({ title: "CI Faculty Research", details: "Faculty-owned submission", data: { researchType: "Journal paper", publicationDate: "2026-11-30" } }) });
    assert.equal(facultyCreatedRecord.status, 201);
    const createdFacultyRecord = (await facultyCreatedRecord.json()).item;
    assert.equal(createdFacultyRecord.status, "pending", "new faculty records must wait for admin review");
    assert.equal(createdFacultyRecord.faculty, facultyUser._id.toString());

    assert.equal((await FacultyRecord.findById(facultyRecord._id)).status, "pending", "editing an approved record must return it to pending review");

    // Repeated failed admin sign-in attempts are throttled.
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const failedLogin = await fetch(`${base}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: `unknown-${attempt}@example.test`, password: "incorrect-password" })
      });
      assert.equal(failedLogin.status, 401, "the first ten failed admin sign-in attempts should return the normal credential error");
    }
    const throttledLogin = await fetch(`${base}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "another-unknown@example.test", password: "incorrect-password" })
    });
    assert.equal(throttledLogin.status, 429, "the eleventh failed admin sign-in attempt should be rate limited");
    assert.match((await throttledLogin.json()).message, /Too many unsuccessful admin sign-in attempts/);
  } finally {
    await ChatConversation.deleteMany({ sessionId });
    await Department.deleteMany({ slug: testSlug });
    await Enquiry.deleteMany({ email: { $in: enquiryEmails } });
    await Facility.deleteMany({ name: facilityName });
    await College.deleteMany({ code: collegeCode });
    await Event.deleteMany({ slug: eventSlug });
    await Notice.deleteMany({ slug: noticeSlug });
    await Faculty.deleteMany({ name: facultyTestName });
    await Placement.deleteMany({ studentName: placementTestName });
    if (facultyUser) { await FacultyRecord.deleteMany({ faculty: facultyUser._id }); await PortalUser.deleteOne({ _id: facultyUser._id }); }
    if (studentUser) await PortalUser.deleteOne({ _id: studentUser._id });
    if (pendingFacultyUser) await PortalUser.deleteOne({ _id: pendingFacultyUser._id });
    if (admin) await Admin.deleteOne({ _id: admin._id });
    if (secondAdmissionsStaff) await Admin.deleteOne({ _id: secondAdmissionsStaff._id });
    if (editorAdmin) await Admin.deleteOne({ _id: editorAdmin._id });
    if (inactiveAdmin) await Admin.deleteOne({ _id: inactiveAdmin._id });
    if (otherFacultyUser) await PortalUser.deleteOne({ _id: otherFacultyUser._id });
    if (superAdmin) await Admin.deleteOne({ _id: superAdmin._id });
    await new Promise(resolve => server.close(resolve));
    await mongoose.disconnect();
  }
});
