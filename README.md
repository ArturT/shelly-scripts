# shelly-scripts

Shelly Scripts for devices like Shelly Plug S Gen3

## Table of contents

* [Shelly Plug S Gen3](#shelly-plug-s-gen3)
  * [Script: LED Light match Tauron G13s tariff](#script-led-light-match-tauron-g13s-tariff)
  * [Script: LED Light match Tauron G13 tariff](#script-led-light-match-tauron-g13-tariff)
  * [Script: Temperature Checker](#script-temperature-checker)

## Shelly Plug S Gen3

__Configuration of the scripts:__

Add the script to your Shelly PlugS Gen3 device in settings: http://192.168.1.57/#/scripts (use your Shelly device IP to connect).

### Script: LED Light match Tauron G13s tariff

__Configuration of the script:__

Ensure `Run on startup` is `ON`.

__About the script:__

The LED light matches Tauron G13s tariff.

![Tauron G13s tariff hours](images/g13s-tariff-hours.png)

For clarity between 🟡 yellow & 🟠 orange colors, we use 💠 light blue for the night tariff. You can use the LED as a night light then.

In winter weekend we use 🟢 dark green for the cheapest period, because that's the cheapest you can get during winter.

Summer has two green colors:

* 🍏 light green - for cheap hours during workdays
* 🟢 dark green - for the cheapest hours during weekend

Public holidays in Poland use the weekend colors. The script covers all of them, both fixed and movable (based on Easter), for any year.

### Script: LED Light match Tauron G13 tariff

Source: `shelly-plug-s-gen3/led-light-match-tauron-g13-tariff.js`

__Configuration of the script:__

Ensure `Run on startup` is `ON`.

__About the script:__

The LED light matches Tauron G13 tariff. It uses three colors:

* 🔴 red - limit energy use (peak hours)
* 🟠 orange - neutral tariff
* 🟢 green - use energy

![Tauron G13 tariff hours](images/g13-tariff-hours.png)

Schedule:

* Summer (1 April - 30 September), workdays:
  * 07:00 - 13:00 - 🟠 orange
  * 13:00 - 19:00 - 🟢 green
  * 19:00 - 22:00 - 🔴 red
  * 22:00 - 07:00 - 🟢 green
* Winter (1 October - 31 March), workdays:
  * 07:00 - 13:00 - 🟠 orange
  * 13:00 - 16:00 - 🟢 green
  * 16:00 - 21:00 - 🔴 red
  * 21:00 - 07:00 - 🟢 green
* Weekends and public holidays: 🟢 green all day

The script covers all public holidays in Poland, both fixed and movable (based on Easter), for any year.

### Script: Temperature Checker

Check the device temperature every 10 seconds and show in diagnostics logs.
