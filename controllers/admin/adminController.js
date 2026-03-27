const { QueryTypes } = require("sequelize");
const db = require("../../models");
const subjectAdminService = require("../../services/admin/subject.service"); 
const qs = require('querystring');  
const userAdminService = require("../../services/admin/user.service");
const examAdminService = require("../../services/admin/exam.service");
const examAdminAttemptService = require("../../services/admin/examAttempt.service"); 
const reportAdminService = require("../../services/admin/report.service"); 

exports.dashboard = async (req, res) => {  
  try {
  const totalUser = await userAdminService.countUsers(); 
  const totalSubject = await subjectAdminService.countSubjects(); 
  const totalExam = await examAdminService.countExams(); 
  const totalAttempt = await examAdminAttemptService.countAttempts();       
  const recentAttempts = await examAdminAttemptService.getRecentAttempts();
  const topExams = await examAdminService.getTopExams(); 
  res.render('admin/dashboard', { title: 'Admin Dashboard - Thống kê', page1: 'dashboard',  
    totalUser, totalSubject, totalExam, totalAttempt , recentAttempts , topExams }); 
  } catch (err) {
    console.error(err);
    res.status(500).send('Error rendering subjects page');
  }
};

exports.user = async (req, res) => { 
  try { 
  const data = await userAdminService.getUsers(req.query); 
  const users = data.users;
  const currentPage = data.currentPage;
  const totalPages = data.totalPages; 
  const filter = req.query;  
  const filter1 = req.query;
  delete filter.page;   
  res.render('admin/user', { title: 'Quản lý người dùng', page1: 'user', users, currentPage, totalPages , filter1 ,filter : qs.stringify(filter) });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error rendering subjects page');
  }
};

exports.monhoc = async (req, res) => {
  try {
    const data = await subjectAdminService.getSubjectsService(req.query);  
    const creator = await subjectAdminService.getAllSubjectCreators();
    const subjects = data.subjects;
    const currentPage = data.currentPage;
    const totalPages = data.totalPages; 
    const filter = req.query;  
    const filter1 = req.query;
    delete filter.page;   
    res.render('admin/monhoc', { title: 'Quản lý môn học', page1: 'monhoc', subjects, currentPage, totalPages , creator, filter1 ,filter : qs.stringify(filter) });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error rendering subjects page');
  }
};


exports.exams = async (req, res) => {
  try {
    const data = await examAdminService.getAdminExams(req.query);  
    const date1 = await subjectAdminService.getSubjectsService({});  
    const data2 = await examAdminService.getAdminCreateExam();
    const subject = date1.subjects;
    const exams = data.exams;
    const currentPage = data.currentPage;
    const totalPages = data.totalPages; 
    const filter = req.query;   
    const creator = data2;
    const filter1 = req.query;
    delete filter.page; 

    res.render('admin/exams', { title: 'Quản lý đề thi', page1: 'exams', exams,subject, creator, currentPage, totalPages , filter1 ,filter : qs.stringify(filter) });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error rendering exams page');
  }
};

exports.submissions = async (req, res) => {
  try {
    const data = await examAdminAttemptService.getAllAttempts(req.query);
    const submissions = data.rows;
    const currentPage = data.currentPage;
    const totalPages = data.totalPages; 
    const filter = req.query; 
    const filter1 = req.query;
    delete filter.page;
    res.render('admin/submissions', { title: 'Quản lý bài làm', page1: 'submissions', submissions, currentPage, totalPages , filter1 ,filter : qs.stringify(filter) });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error rendering submissions page');
  }
};

exports.reports = async (req, res) => { 
  try { 
    const data = await reportAdminService.getReports(req.query); 
    const reports = data.reports; 
    const currentPage = data.currentPage; 
    const totalPages = data.totalPages; 
    const filter = req.query;  
    const filter1 = req.query;
    delete filter.page;
    res.render('admin/reports', { title: 'Quản lý báo cáo', page1: 'reports', reports, currentPage, totalPages , filter1 ,filter : qs.stringify(filter) }); 
  } catch (err) {
    console.error(err);
    res.status(500).send('Error rendering reports page');
  }
};
