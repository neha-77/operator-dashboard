import { useState } from 'react';

// Initial dummy data to showcase the array of objects structure
const initialChecklist = [
    { id: '1', text: 'Inspect machine guards and safety devices', isChecked: false },
    { id: '2', text: 'Check fluid levels (oil, coolant, hydraulics)', isChecked: false },
    { id: '3', text: 'Verify emergency stop buttons are functional', isChecked: false },
    { id: '4', text: 'Clean work area and remove debris', isChecked: false },
];

export const useChecklist = () => {
    const [checklist, setChecklist] = useState(initialChecklist);

    // Toggle item status
    const toggleChecklistStatus = (id) => {
        setChecklist((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, isChecked: !item.isChecked } : item
            )
        );
    };

    // Add new item
    const addChecklistItem = (text) => {
        if (!text.trim()) return;
        const newItem = {
            id: Date.now().toString(),
            text,
            isChecked: false,
        };
        setChecklist((prev) => [...prev, newItem]);
    };

    // Edit item
    const editChecklistItem = (id, newText) => {
        if (!newText.trim()) return;
        setChecklist((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, text: newText } : item
            )
        );
    };

    // Delete item
    const deleteChecklistItem = (id) => {
        setChecklist((prev) => prev.filter((item) => item.id !== id));
    };

    // Check if all items are completed
    const isAllChecked = checklist.length > 0 && checklist.every((item) => item.isChecked);

    return {
        checklist,
        toggleChecklistStatus,
        addChecklistItem,
        editChecklistItem,
        deleteChecklistItem,
        isAllChecked,
    };
};
