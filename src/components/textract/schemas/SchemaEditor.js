import React, { useState, useEffect } from 'react';
import { Typography, TextField, Select, MenuItem, Button, Grid, Box } from '@material-ui/core';
import axiosAuth from '../../../utils/axiosWithAuth';

// Data type options for the form
const typeOptions = [
  'Text',
  'Number',
  'Date',
  'Group',
  'List of Text',
  'List of Number',
  'List of Date',
  'List of Group',
];

// Generate schema string with comments
const generateSchemaString = (schema, indent = 0) => {
  const spaces = ' '.repeat(indent * 2);
  let result = spaces + '{\n';
  schema.forEach((column, index) => {
    const comma = index < schema.length - 1 ? ',' : '';
    result += `${spaces}  "${column.name}": `;
    if (column.type === 'Group') {
      result += '{\n';
      result += generateSchemaString(column.subColumns, indent + 1);
      result += `${spaces}  } // ${column.description || ''}${comma}\n`;
    } else if (column.type.startsWith('List of ')) {
      const itemType = column.type.slice(8);
      result += '[ ';
      if (itemType === 'Group') {
        result += '{\n';
        result += generateSchemaString(column.subColumns, indent + 1);
        result += `${spaces}    }`;
      } else {
        result += `"${itemType}"`;
      }
      result += ` ] // ${column.description || ''}${comma}\n`;
    } else {
      result += `<${column.type}> // ${column.description || ''}${comma}\n`;
    }
  });
  result += spaces + '}';
  return result;
};

const COLOR_MAP = ["#ffffff", "#f6f6f6", "#F1f1f1"]


// ColumnEditor component for individual column entries
const ColumnEditor = ({ column, path, updateColumn, addSubColumn, removeColumn }) => {
  const handleNameChange = (event) => {
    updateColumn(path, { ...column, name: event.target.value });
  };

  const handleTypeChange = (event) => {
    const newType = event.target.value;
    const newColumn = {
      ...column,
      type: newType,
      subColumns: (newType === 'Group' || newType === 'List of Group') ? column.subColumns : [],
    };
    updateColumn(path, newColumn);
  };

  const handleDescriptionChange = (event) => {
    updateColumn(path, { ...column, description: event.target.value });
    console.log(path)
  };

  const canHaveSubColumns = column.type === 'Group' || column.type === 'List of Group';

  return (
    <Box pl={path.length * 4} mt={3}>
      <Grid container spacing={3} alignItems="center">
        <Grid item xs={3}>
          <TextField
            label="Column Name"
            value={column.name}
            onChange={handleNameChange}
            fullWidth
            placeholder="e.g., Name"
          />
        </Grid>
        <Grid item xs={3}>
          <Select value={column.type} onChange={handleTypeChange} fullWidth displayEmpty>
            <MenuItem value="" disabled>
              Select Type
            </MenuItem>
            {typeOptions.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </Select>
        </Grid>
        <Grid item xs={4}>
          <TextField
            label="Description"
            value={column.description}
            onChange={handleDescriptionChange}
            fullWidth
            placeholder="Optional explanation"
          />
        </Grid>
        <Grid item xs={2}>
          <Button onClick={() => removeColumn(path)} color="secondary">
            Remove
          </Button>
          {canHaveSubColumns && (
            <Button onClick={() => addSubColumn(path)} color="primary">
              Add Sub-Column
            </Button>
          )}
        </Grid>
      </Grid>
      {canHaveSubColumns && (
        <Box style={{border: '1px solid #888', marginTop: 16, paddingBottom: 20, backgroundColor: COLOR_MAP[path.length] || "#ffffff"}} >
          {column.subColumns.map((subColumn, index) => (
            <ColumnEditor
              key={index}
              column={subColumn}
              path={[...path, index]}
              updateColumn={updateColumn}
              addSubColumn={addSubColumn}
              removeColumn={removeColumn}
            />
          ))}
        </Box>
      )}
    </Box>
  );
};




// Main SchemaEditor component with styling
const SchemaEditor = () => {
  const [schema, setSchema] = useState([]);
  const [schemaName, setSchemaName] = useState("New Schema")
  const [outputString, setOutputString] = useState('');

  useEffect(() => {
    setOutputString(generateSchemaString(schema));
  }, [schema]);

  const handleSchemaSave = _ => {
    console.log("Saving schema:", schema)
    // axiosAuth().post("/schemas/", schema)
    // .then(r => console.log(r))
    // .catch(e => console.log(e))
  }

  const addTopLevelColumn = () => {
    if (schema.length < 20) {
      setSchema([...schema, { name: '', type: 'Text', description: '', subColumns: [] }]);
    }
  };

  const updateColumn = (path, newColumn) => {
    const updateColumnRecursive = (columns, path) => {
      if (path.length === 1) {
        return columns.map((col, idx) => (idx === path[0] ? newColumn : col));
      } else {
        const [first, ...rest] = path;
        return columns.map((col, idx) => {
          if (idx === first) {
            return { ...col, subColumns: updateColumnRecursive(col.subColumns, rest) };
          }
          return col;
        });
      }
    };
    setSchema(updateColumnRecursive(schema, path));
  };

  const addSubColumn = (parentPath) => {
    const newSubColumn = { name: '', type: 'Text', description: '', subColumns: [] };
    const addSubColumnRecursive = (columns, path) => {
      if (path.length === 0) {
        return [...columns, newSubColumn];
      } else {
        const [first, ...rest] = path;
        return columns.map((col, idx) => {
          if (idx === first) {
            return { ...col, subColumns: addSubColumnRecursive(col.subColumns, rest) };
          }
          return col;
        });
      }
    };
    setSchema(addSubColumnRecursive(schema, parentPath));
  };

  const removeColumn = (path) => {
    const removeColumnRecursive = (columns, path) => {
      if (path.length === 1) {
        return columns.filter((_, idx) => idx !== path[0]);
      } else {
        const [first, ...rest] = path;
        return columns.map((col, idx) => {
          if (idx === first) {
            return { ...col, subColumns: removeColumnRecursive(col.subColumns, rest) };
          }
          return col;
        });
      }
    };
    setSchema(removeColumnRecursive(schema, path));
  };

  return (
    <Box p={2} maxWidth={1200} margin="auto">
      <Typography variant='h2'>Schemas</Typography>
      <TextField 
        label="Name"
        variant='outlined'
        value={schemaName}
        onChange={e => setSchemaName(e.target.value)}
      />
      {schema.length === 0 && (
        <Box mt={2}>Click "Add Column" to start building your custom schema.</Box>
      )}
      {schema.map((column, index) => (
        <ColumnEditor
          key={index}
          column={column}
          path={[index]}
          updateColumn={updateColumn}
          addSubColumn={addSubColumn}
          removeColumn={removeColumn}
          
        />
      ))}
      <Button
        style={{marginTop: 20}}
        onClick={addTopLevelColumn}
        disabled={schema.length >= 20}
        variant="contained"
        color="primary"
      >
        Add Column
      </Button>
      {schema.length > 0 && (
        <Box mt={4}>
          <h3>Schema Preview</h3>
          <pre style={{ background: '#f5f5f5', padding: '10px', borderRadius: '4px' }}>
            {outputString}
          </pre>
        </Box>
      )}

      <Button
        style={{marginTop: 20}}
        onClick={handleSchemaSave}
        variant="contained"
        color="primary"
      >
          Save Schema
      </Button>
    </Box>
  );
};

export default SchemaEditor;