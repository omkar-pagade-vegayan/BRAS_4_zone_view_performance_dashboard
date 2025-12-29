  import React, { useState, useMemo, useEffect } from 'react';
  import {
    Box, Typography, Autocomplete, TextField, InputAdornment,
    type AutocompleteChangeReason,
  } from '@mui/material';
  import SearchIcon from '@mui/icons-material/Search';
  import { styled } from '@mui/material/styles';
import { useAppSelector } from '../../utils/customHooks/reactDataHooks';
import axiosClient from '../axiosData/axiosClient';
import { CIRCLE_OPTIONS_API } from '../axiosData/apis';


  interface CircleProps {
    selectedCircle: string;
    setSelectedCircle: React.Dispatch<React.SetStateAction<string>>;
  }
  const StyledAutocomplete = styled(Autocomplete)(() => ({
    minWidth: "10vw",
    maxWidth: "10vw",
    height: "4vh",
    maxHeight: "4vh",
    width: "10vw",
    "& .MuiOutlinedInput-root": {
      padding: "0.5vh 0vh",
      fontSize: "2vh",
      color: "#333",
      backgroundColor: "white",
      minHeight: "4vh",
      maxHeight: "4vh",
      height: "4vh",
      // border:'0.1vw solid red',
      "& input": {
        padding: 0,
        fontSize: "1.6vh",
        color: "#333",
      },
      "& .MuiAutocomplete-endAdornment": {
        right: "0.4vw",
        "& .MuiSvgIcon-root": {
          fontSize: "2vh",
        },
      },
    },
    "& .MuiAutocomplete-paper": {
      maxHeight: "30vh",
      fontSize: "1.6vh",
    },
    "& .MuiAutocomplete-option": {
      fontSize: "1.6vh",
      padding: "0.5vh 1vh",
    },
  }));



  const Circle: React.FC<CircleProps> = ({ selectedCircle, setSelectedCircle }) => {
    const [circleOptions, setCircleOptions] = useState<string[]>([]);
    const [inputValue, setInputValue] = useState<string>('');
    const user = useAppSelector((state) => state.user.user);
    
    const fetchCircleOptions = async () => {
      try {
        const response = await axiosClient.get(CIRCLE_OPTIONS_API);
        if (response.status === 200) {
          setCircleOptions(response.data);
        }
      } catch (error) {
        console.error("Failed to fetch circle options", error);
      }
    };
    
    useEffect(() => {
        fetchCircleOptions();
    }, []);

    const optionsWithAll = useMemo(() => {
      if (circleOptions.length > 0 && !circleOptions.includes('ALL')) {
        return ['ALL', ...circleOptions];
      }
      return circleOptions.length > 0 ? circleOptions : ['ALL'];
    }, [circleOptions]);

    // Custom filtering with priority - STARTS WITH comes first
    const filterOptions = (options: string[], { inputValue }: any) => {
      if (!inputValue.trim()) {
        return options;
      }

      const searchTerm = inputValue.toLowerCase().trim();
      
      // Separate starts-with and contains matches
      const startsWithMatches: string[] = [];
      const containsMatches: string[] = [];
      
      options.forEach(option => {
        const optionLower = option.toLowerCase();
        
        if (optionLower.startsWith(searchTerm)) {
          startsWithMatches.push(option);
        } else if (optionLower.includes(searchTerm)) {
          containsMatches.push(option);
        }
      });
      
      // Return starts-with first, then contains
      return [...startsWithMatches, ...containsMatches];
    };

    const handleChange = (event: React.SyntheticEvent, newValue: unknown, reason: AutocompleteChangeReason) => {
      const value = (newValue as string) || '';
      setSelectedCircle(value);
    };

    const handleInputChange = (event: any, newInputValue: string) => {
      setInputValue(newInputValue);
    };

    // Custom render option to highlight matching text
    const renderOption = (props: any, option: string) => (
      <Box component="li" {...props}>
        {inputValue.trim() ? (
          <span
            dangerouslySetInnerHTML={{
              __html: option.replace(
                new RegExp(`(${inputValue.trim()})`, 'gi'),
                '<mark style="background-color: #ffeb3b; padding: 0;">$1</mark>'
              ),
            }}
          />
        ) : (
          option
        )}
      </Box>
    );

    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '1vh' }}>
        <Typography
          sx={{
            color: 'white',
            fontSize: '2vh',
            minWidth: 'fit-content',
          }}
        >
          Circle
        </Typography>

        <StyledAutocomplete
          value={selectedCircle || null}
          onChange={handleChange}
          inputValue={inputValue}
          onInputChange={handleInputChange}
          options={optionsWithAll}
          filterOptions={filterOptions}
          renderOption={renderOption}
          noOptionsText="No results found"
          size="small"
          clearOnBlur={false}
          selectOnFocus={true}
          handleHomeEndKeys={true}
          freeSolo={false}
          renderInput={(params) => (
            <TextField
              {...params}
              placeholder="Search circles..."
              variant="outlined"
              sx={{
                width: '10vw',
                minHeight: '4vh',
                fontSize: '1.6vh',
                '& .MuiOutlinedInput-root': {
                  height: '4vh',
                  fontSize: '1.6vh',
                  '& input': {
                    padding: '0.5vh 0.5vw',
                    fontSize: '1.5vh',
                  }
                }
              }}
              InputProps={{
                ...params.InputProps,
                startAdornment: (
                  <InputAdornment position="start" sx={{ maxHeight: '4vh' }}>
                    <SearchIcon sx={{ fontSize: '3vh', color: 'rgba(0, 0, 0, 0.5)' }} />
                  </InputAdornment>
                ),
              }}
            />
          )}
        />
      </Box>  
    );
  };

  export default Circle;