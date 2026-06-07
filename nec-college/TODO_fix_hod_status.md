# TODO: Fix HOD Status Update for Department Complaints

## Pending Tasks
- [x] Update GET `/api/staff/dashboard` for teachers to fetch complaints where `department === req.user.department`
- [x] Update GET `/api/staff/complaints` for teachers to query by `department` instead of `category: 'academics'`
- [x] Update PUT `/api/staff/complaints/:id/status` for teachers to allow updates where `complaint.department === req.user.department`

## Followup Steps
- [ ] Test the changes by running the application and verifying HODs can update status for complaints in their department
