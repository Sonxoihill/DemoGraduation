package com.example.demograduation.service;

import com.example.demograduation.entity.Department;

import java.util.List;

public interface DepartmentService {

    List<Department> getAllDepartments();

    Department getDepartmentById(Integer id);

    Department createDepartment(Department department);

    Department updateDepartment(Integer id, Department department);

    void deleteDepartment(Integer id);
}
