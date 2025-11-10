import React, { useEffect, useState } from "react";
import { Table, Button, Spin, Popconfirm, message } from "antd";
import axios from "axios";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";


import { baseurl } from "../helper/Helper";

const FormTable = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ Fetch all form data
  const fetchData = async () => {
    try {
      const res = await axios.get(`${baseurl}/api/forms/getAll`);
      setData(res.data);
    } catch (err) {
      console.error("Fetch failed:", err);
      message.error("Failed to fetch data!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ✅ Delete by ID
  const handleDelete = async (id) => {
    try {
      await axios.delete(`${baseurl}/api/forms/delete/${id}`);
      message.success("Deleted successfully!");
      setData((prev) => prev.filter((item) => item._id !== id));
    } catch (error) {
      console.error("Delete failed:", error);
      message.error("Failed to delete entry!");
    }
  };

  // ✅ Define Table Columns
  const columns = [
    { title: "Name", dataIndex: "name", key: "name" },
    { title: "Email", dataIndex: "email", key: "email" },
    { title: "Phone", dataIndex: "phone", key: "phone" },
    {
      title: "Website",
      dataIndex: "website",
      key: "website",
      render: (text) => (
        <a href={text} target="_blank" rel="noopener noreferrer">
          {text}
        </a>
      ),
    },
    {
      title: "Services",
      dataIndex: "services",
      key: "services",
      render: (services) =>
        Array.isArray(services) ? services.join(", ") : services,
    },
    { title: "Comment", dataIndex: "comment", key: "comment" },
    {
      title: "Created At",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => new Date(date).toLocaleString(),
    },
    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <Popconfirm
          title="Are you sure you want to delete this entry?"
          onConfirm={() => handleDelete(record._id)}
          okText="Yes"
          cancelText="No"
        >
          <Button type="primary" danger size="small">
            Delete
          </Button>
        </Popconfirm>
      ),
    },
  ];

  // ✅ Export to Excel
  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "FormData");
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const file = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(file, "form_data.xlsx");
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>📋 Form Submissions</h2>
      <Button
        type="primary"
        onClick={exportToExcel}
        style={{ marginBottom: 16 }}
      >
        Export to Excel
      </Button>
      {loading ? (
        <Spin tip="Loading data..." />
      ) : (
        <Table
          rowKey="_id"
          columns={columns}
          dataSource={data}
          bordered
          pagination={{ pageSize: 5 }}
        />
      )}
    </div>
  );
};

export default FormTable;
