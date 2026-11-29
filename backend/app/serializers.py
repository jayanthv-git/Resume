def user_dict(user):
    return {
        "id": user.id,
        "fullName": user.full_name,
        "email": user.email,
        "role": user.role.value,
        "company": user.company,
        "phone": user.phone,
        "location": user.location,
        "headline": user.headline,
        "createdAt": user.created_at.isoformat(),
    }


def job_dict(job, application_count=0, screened_count=0, shortlisted_count=0):
    return {
        "id": job.id,
        "title": job.title,
        "company": job.company,
        "department": job.department,
        "location": job.location,
        "employmentType": job.employment_type,
        "experienceLevel": job.experience_level,
        "salaryMin": job.salary_min,
        "salaryMax": job.salary_max,
        "description": job.description,
        "requiredSkills": job.required_skills,
        "status": job.status.value,
        "recruiterId": job.recruiter_id,
        "applicationCount": application_count,
        "screenedCount": screened_count,
        "shortlistedCount": shortlisted_count,
        "createdAt": job.created_at.isoformat(),
        "updatedAt": job.updated_at.isoformat(),
    }


def resume_dict(resume):
    return {
        "id": resume.id,
        "originalFilename": resume.original_filename,
        "mimeType": resume.mime_type,
        "fileSize": resume.file_size,
        "createdAt": resume.created_at.isoformat(),
    }


def screening_dict(result):
    if not result:
        return None
    return {
        "id": result.id,
        "overallScore": result.overall_score,
        "skillsScore": result.skills_score,
        "experienceScore": result.experience_score,
        "educationScore": result.education_score,
        "matchingSkills": result.matching_skills,
        "missingSkills": result.missing_skills,
        "explanation": result.explanation,
        "screeningStatus": result.screening_status.value,
        "provider": result.provider,
        "createdAt": result.created_at.isoformat(),
        "updatedAt": result.updated_at.isoformat(),
    }


def application_dict(application, include_candidate=False):
    data = {
        "id": application.id,
        "status": application.status.value,
        "appliedAt": application.applied_at.isoformat(),
        "updatedAt": application.updated_at.isoformat(),
        "job": job_dict(application.job),
        "resume": resume_dict(application.resume),
        "screeningResult": screening_dict(application.screening_result),
    }
    if include_candidate:
        data["candidate"] = user_dict(application.applicant)
    return data
