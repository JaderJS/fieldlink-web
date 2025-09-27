    'use client';

    import {
        Combobox,
        ComboboxContent,
        ComboboxEmpty,
        ComboboxGroup,
        ComboboxInput,
        ComboboxItem,
        ComboboxList,
        ComboboxTrigger,
    } from '@/components/ui/kibo-ui/combobox';
    import { useState } from 'react';

    const plants = [
        {
            value: 0,
            label: 'Monstera Deliciosa (Swiss Cheese Plant)',
        },
        {
            value: 1,
            label: 'Ficus Lyrata (Fiddle Leaf Fig)',
        },
        {
            value: 2,
            label: 'Sansevieria Trifasciata (Snake Plant)',
        },
        {
            value: 3,
            label: 'Spathiphyllum Wallisii (Peace Lily)',
        },
        {
            value: 4,
            label: 'Epipremnum Aureum (Golden Pothos)',
        },
        {
            value: 5,
            label: 'Calathea Orbifolia (Prayer Plant)',
        },
    ];

    export const ExampleCombobox = () => {
        // const [open, setOpen] = useState(false);
        const [value, setValue] = useState(plants[0].value);

        return (
            <Combobox
                data={plants.map(({ value, label }) => ({ value: String(value), label }))}
                onValueChange={(value) => setValue(Number(value))}
                type="client"
                value={String(value)}
            >
                <ComboboxTrigger />
                <ComboboxContent>
                    <ComboboxInput />
                    <ComboboxEmpty />
                    <ComboboxList>
                        <ComboboxGroup>
                            {plants.map((plant) => (
                                <ComboboxItem key={plant.value} value={String(plant.value)}>
                                    {plant.label}
                                </ComboboxItem>
                            ))}
                        </ComboboxGroup>
                    </ComboboxList>
                </ComboboxContent>
            </Combobox>
        );
    };

    export default ExampleCombobox;