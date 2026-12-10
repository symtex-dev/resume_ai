terraform {
    source = "${local.parent.tf_url}booking-engine/spoke"
}

include "root" {
    path   = find_in_parent_folders("root.hcl")
    expose = true
}

locals {
    parent      = read_terragrunt_config(find_in_parent_folders("root.hcl")).locals
    environment = basename(dirname(get_terragrunt_dir()))
    folder_name = basename(get_terragrunt_dir())
    hub_subscription_id = get_env("AZURE_HUB_SUBSCRIPTION_ID")
}

dependency "rg" {
    config_path = "../resource_group"
    mock_outputs_allowed_terraform_commands = ["init", "plan", "validate"]
    mock_outputs = {
        name = "mock-resource-group"
    }
}

inputs = {
    name                = "${local.parent.prefix}-${local.environment}-spoke"
    resource_group_name = dependency.rg.outputs.name
    location            = local.parent.location
    address_space       = ["10.15.0.0/15"]
    # subnets = {
    #     "${local.parent.prefix}-${local.environment}-subnet" = {
    #         address_prefixes = ["10.10.1.0/24"]
    #     }

    #     "container-apps-subnet" =  {
    #         address_prefixes = ["10.10.6.0/23"]
    #         delegations = {
    #             container-apps = {
    #                 service_name = "Microsoft.App/environments"
    #             }
    #         }
    #     }
    # }
    tags = {
        environment = local.environment
    }
}


generate "alias" {
    path = "alias.tf"
    if_exists = "overwrite_terragrunt"

    contents = <<EOF

provider "azurerm" {
  alias           = "hub"
  features        {}
  subscription_id = "${get_env("AZURE_HUB_SUBSCRIPTION_ID", get_env("AZURE_RESOURCE_SUBSCRIPTION_ID"))}"
}

EOF
}
