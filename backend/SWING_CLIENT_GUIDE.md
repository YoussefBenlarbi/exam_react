# Create Swing Client for SOAP Services

## Step 1: Generate SOAP Client Classes with wsimport

First, make sure your application is deployed and running on WildFly.

Then run these commands to generate Java client classes:

```bash
cd D:\Programming\Projects\isga\JEE

mkdir school-soap-client
cd school-soap-client

wsimport -keep -s src -d bin -p com.redwan.client.student http://localhost:8080/school-rest-jax-rs-1.0-SNAPSHOT/StudentService?wsdl

wsimport -keep -s src -d bin -p com.redwan.client.subject http://localhost:8080/school-rest-jax-rs-1.0-SNAPSHOT/SubjectService?wsdl

wsimport -keep -s src -d bin -p com.redwan.client.score http://localhost:8080/school-rest-jax-rs-1.0-SNAPSHOT/ScoreService?wsdl
```

### What these commands do:
- `wsimport` - JAX-WS tool to generate client code from WSDL
- `-keep` - Keep generated source files
- `-s src` - Put source files in src directory
- `-d bin` - Put compiled classes in bin directory
- `-p com.redwan.client.student` - Package name for generated classes
- URL - WSDL location

### If wsimport is not found:
```bash
# Add JDK bin to PATH or use full path:
"C:\Program Files\Java\jdk-17.0.10\bin\wsimport.exe" -keep -s src -d bin -p com.redwan.client.student http://localhost:8080/school-rest-jax-rs-1.0-SNAPSHOT/StudentService?wsdl
```

## Step 2: Create Maven Project for Swing Client

Create `pom.xml`:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 
         http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    
    <groupId>com.redwan</groupId>
    <artifactId>school-soap-client</artifactId>
    <version>1.0-SNAPSHOT</version>
    
    <properties>
        <maven.compiler.source>17</maven.compiler.source>
        <maven.compiler.target>17</maven.compiler.target>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    </properties>
    
    <dependencies>
        <dependency>
            <groupId>jakarta.xml.ws</groupId>
            <artifactId>jakarta.xml.ws-api</artifactId>
            <version>4.0.0</version>
        </dependency>
        <dependency>
            <groupId>com.sun.xml.ws</groupId>
            <artifactId>jaxws-rt</artifactId>
            <version>4.0.0</version>
        </dependency>
    </dependencies>
    
    <build>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-compiler-plugin</artifactId>
                <version>3.11.0</version>
            </plugin>
        </plugins>
    </build>
</project>
```

## Step 3: Example Swing Client Code

### StudentManagementUI.java
```java
package com.redwan.ui;

import com.redwan.client.student.*;
import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.util.List;

public class StudentManagementUI extends JFrame {
    
    private StudentService_Service service;
    private StudentService port;
    
    private JTable studentTable;
    private DefaultTableModel tableModel;
    private JTextField txtFirstName, txtLastName, txtEmail, txtDOB;
    
    public StudentManagementUI() {
        initService();
        initComponents();
        loadStudents();
    }
    
    private void initService() {
        service = new StudentService_Service();
        port = service.getStudentServicePort();
    }
    
    private void initComponents() {
        setTitle("Student Management");
        setDefaultCloseOperation(EXIT_ON_CLOSE);
        setSize(800, 600);
        setLayout(new BorderLayout());
        
        // Table
        String[] columns = {"ID", "First Name", "Last Name", "Email", "Date of Birth"};
        tableModel = new DefaultTableModel(columns, 0);
        studentTable = new JTable(tableModel);
        add(new JScrollPane(studentTable), BorderLayout.CENTER);
        
        // Form Panel
        JPanel formPanel = new JPanel(new GridLayout(5, 2, 10, 10));
        formPanel.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));
        
        formPanel.add(new JLabel("First Name:"));
        txtFirstName = new JTextField();
        formPanel.add(txtFirstName);
        
        formPanel.add(new JLabel("Last Name:"));
        txtLastName = new JTextField();
        formPanel.add(txtLastName);
        
        formPanel.add(new JLabel("Email:"));
        txtEmail = new JTextField();
        formPanel.add(txtEmail);
        
        formPanel.add(new JLabel("Date of Birth:"));
        txtDOB = new JTextField();
        formPanel.add(txtDOB);
        
        // Buttons
        JPanel buttonPanel = new JPanel(new FlowLayout());
        JButton btnAdd = new JButton("Add");
        JButton btnUpdate = new JButton("Update");
        JButton btnDelete = new JButton("Delete");
        JButton btnRefresh = new JButton("Refresh");
        
        btnAdd.addActionListener(e -> addStudent());
        btnUpdate.addActionListener(e -> updateStudent());
        btnDelete.addActionListener(e -> deleteStudent());
        btnRefresh.addActionListener(e -> loadStudents());
        
        buttonPanel.add(btnAdd);
        buttonPanel.add(btnUpdate);
        buttonPanel.add(btnDelete);
        buttonPanel.add(btnRefresh);
        
        formPanel.add(buttonPanel);
        
        add(formPanel, BorderLayout.SOUTH);
        
        // Table selection listener
        studentTable.getSelectionModel().addListSelectionListener(e -> {
            if (!e.getValueIsAdjusting() && studentTable.getSelectedRow() != -1) {
                loadSelectedStudent();
            }
        });
    }
    
    private void loadStudents() {
        try {
            List<Student> students = port.getAllStudents();
            tableModel.setRowCount(0);
            
            for (Student student : students) {
                Object[] row = {
                    student.getId(),
                    student.getFirstName(),
                    student.getLastName(),
                    student.getEmail(),
                    student.getDateOfBirth()
                };
                tableModel.addRow(row);
            }
        } catch (Exception e) {
            JOptionPane.showMessageDialog(this, 
                "Error loading students: " + e.getMessage(),
                "Error", JOptionPane.ERROR_MESSAGE);
        }
    }
    
    private void addStudent() {
        try {
            Student student = new Student();
            student.setFirstName(txtFirstName.getText());
            student.setLastName(txtLastName.getText());
            student.setEmail(txtEmail.getText());
            student.setDateOfBirth(txtDOB.getText());
            
            port.createStudent(student);
            
            JOptionPane.showMessageDialog(this, "Student added successfully!");
            clearForm();
            loadStudents();
        } catch (Exception e) {
            JOptionPane.showMessageDialog(this, 
                "Error adding student: " + e.getMessage(),
                "Error", JOptionPane.ERROR_MESSAGE);
        }
    }
    
    private void updateStudent() {
        int selectedRow = studentTable.getSelectedRow();
        if (selectedRow == -1) {
            JOptionPane.showMessageDialog(this, "Please select a student to update");
            return;
        }
        
        try {
            Long id = (Long) tableModel.getValueAt(selectedRow, 0);
            
            Student student = new Student();
            student.setFirstName(txtFirstName.getText());
            student.setLastName(txtLastName.getText());
            student.setEmail(txtEmail.getText());
            student.setDateOfBirth(txtDOB.getText());
            
            port.updateStudent(id, student);
            
            JOptionPane.showMessageDialog(this, "Student updated successfully!");
            clearForm();
            loadStudents();
        } catch (Exception e) {
            JOptionPane.showMessageDialog(this, 
                "Error updating student: " + e.getMessage(),
                "Error", JOptionPane.ERROR_MESSAGE);
        }
    }
    
    private void deleteStudent() {
        int selectedRow = studentTable.getSelectedRow();
        if (selectedRow == -1) {
            JOptionPane.showMessageDialog(this, "Please select a student to delete");
            return;
        }
        
        int confirm = JOptionPane.showConfirmDialog(this, 
            "Are you sure you want to delete this student?",
            "Confirm Delete", JOptionPane.YES_NO_OPTION);
        
        if (confirm == JOptionPane.YES_OPTION) {
            try {
                Long id = (Long) tableModel.getValueAt(selectedRow, 0);
                port.deleteStudent(id);
                
                JOptionPane.showMessageDialog(this, "Student deleted successfully!");
                clearForm();
                loadStudents();
            } catch (Exception e) {
                JOptionPane.showMessageDialog(this, 
                    "Error deleting student: " + e.getMessage(),
                    "Error", JOptionPane.ERROR_MESSAGE);
            }
        }
    }
    
    private void loadSelectedStudent() {
        int selectedRow = studentTable.getSelectedRow();
        txtFirstName.setText((String) tableModel.getValueAt(selectedRow, 1));
        txtLastName.setText((String) tableModel.getValueAt(selectedRow, 2));
        txtEmail.setText((String) tableModel.getValueAt(selectedRow, 3));
        txtDOB.setText((String) tableModel.getValueAt(selectedRow, 4));
    }
    
    private void clearForm() {
        txtFirstName.setText("");
        txtLastName.setText("");
        txtEmail.setText("");
        txtDOB.setText("");
        studentTable.clearSelection();
    }
    
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            new StudentManagementUI().setVisible(true);
        });
    }
}
```

## Step 4: What to Tell AI Agent

Tell the AI agent:

"Create a Java Swing desktop application that consumes SOAP web services from:
- http://localhost:8080/school-rest-jax-rs-1.0-SNAPSHOT/StudentService?wsdl
- http://localhost:8080/school-rest-jax-rs-1.0-SNAPSHOT/SubjectService?wsdl
- http://localhost:8080/school-rest-jax-rs-1.0-SNAPSHOT/ScoreService?wsdl

Requirements:
1. Use wsimport to generate SOAP client classes from WSDL
2. Create a Swing UI with JTable, forms, and CRUD buttons
3. Implement tabs for Students, Subjects, and Scores management
4. Use JTable to display data from SOAP service
5. Use forms with text fields for add/edit operations
6. Include buttons: Add, Update, Delete, Refresh
7. Show confirmation dialogs for delete operations
8. Display error messages in JOptionPane
9. Use proper layout managers (BorderLayout, GridLayout)
10. Make it a Maven project with jakarta.xml.ws and jaxws-rt dependencies"

## Quick Commands Summary

```bash
# 1. Generate client classes
cd D:\Programming\Projects\isga\JEE
mkdir school-soap-client
cd school-soap-client

wsimport -keep -s src -p com.redwan.client.student http://localhost:8080/school-rest-jax-rs-1.0-SNAPSHOT/StudentService?wsdl

wsimport -keep -s src -p com.redwan.client.subject http://localhost:8080/school-rest-jax-rs-1.0-SNAPSHOT/SubjectService?wsdl

wsimport -keep -s src -p com.redwan.client.score http://localhost:8080/school-rest-jax-rs-1.0-SNAPSHOT/ScoreService?wsdl

# 2. Create Maven project structure
mkdir -p src/main/java/com/redwan/ui
mkdir -p src/main/resources

# 3. Copy pom.xml and Java code

# 4. Build and run
mvn clean compile
mvn exec:java -Dexec.mainClass="com.redwan.ui.StudentManagementUI"
```

## Generated Classes Structure

After wsimport, you'll have:
```
src/
└── com/
    └── redwan/
        └── client/
            ├── student/
            │   ├── StudentService.java (port interface)
            │   ├── StudentService_Service.java (service class)
            │   ├── Student.java (entity)
            │   ├── GetAllStudents.java
            │   ├── GetAllStudentsResponse.java
            │   └── ... (other generated classes)
            ├── subject/
            │   └── ... (similar structure)
            └── score/
                └── ... (similar structure)
```

## Usage in Your Swing App

```java
// Initialize service
StudentService_Service service = new StudentService_Service();
StudentService port = service.getStudentServicePort();

// Call methods
List<Student> students = port.getAllStudents();
Student student = port.getStudentById(1L);
Student newStudent = port.createStudent(student);
boolean deleted = port.deleteStudent(1L);
```

That's it! The wsimport command does all the heavy lifting of generating client code from WSDL!

