terraform {
    source = "${local.parent.tf_url}core/storage-account"
}

include "root" {
    path   = find_in_parent_folders("root.hcl")
    expose = true
}

locals {
    parent      = read_terragrunt_config(find_in_parent_folders("root.hcl")).locals
    environment = basename(dirname(get_terragrunt_dir()))
    folder_name = basename(get_terragrunt_dir())
}

dependency "rg" {
    config_path = "../core/resource_group"
    mock_outputs_allowed_terraform_commands = ["init", "plan", "validate"]
    mock_outputs = {
        name = "mock-resource-group"
    }
}

inputs = {
    name = "${local.parent.prefix}enginestorage"
    location = local.parent.location
    resource_group_name = dependency.rg.outputs.name
}
